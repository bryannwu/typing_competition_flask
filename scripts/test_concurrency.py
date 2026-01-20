#!/usr/bin/env python3
"""
并发测试脚本 - 模拟多个用户同时提交成绩

使用方法:
    python3 scripts/test_concurrency.py
    python3 scripts/test_concurrency.py --users 50 --url http://localhost:5000
"""

import argparse
import json
import random
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError


def submit_score(url, user_id, class_name="测试班级"):
    """模拟单个用户提交成绩"""
    student_name = f"测试学生{user_id}"
    time_spent = random.uniform(5.0, 15.0)
    accuracy = random.randint(90, 100)

    # 1. Login
    login_data = f"class_name={class_name}&student_name={student_name}".encode('utf-8')
    login_req = Request(
        f"{url}/login",
        data=login_data,
        headers={'Content-Type': 'application/x-www-form-urlencoded'}
    )

    try:
        with urlopen(login_req, timeout=30) as response:
            cookies = response.getheader('Set-Cookie', '')
    except (HTTPError, URLError) as e:
        return {
            'user_id': user_id,
            'success': False,
            'error': f"Login failed: {str(e)}",
            'time': None
        }

    # 2. Submit score
    submit_data = json.dumps({
        'time': time_spent,
        'accuracy': accuracy
    }).encode('utf-8')

    submit_req = Request(
        f"{url}/api/submit",
        data=submit_data,
        headers={
            'Content-Type': 'application/json',
            'Cookie': cookies
        }
    )

    start_time = time.time()
    try:
        with urlopen(submit_req, timeout=30) as response:
            result = json.loads(response.read().decode('utf-8'))
            elapsed = time.time() - start_time

            return {
                'user_id': user_id,
                'success': result.get('success', False),
                'error': None,
                'time': elapsed,
                'is_best': result.get('is_best'),
                'rank': result.get('rank')
            }
    except HTTPError as e:
        elapsed = time.time() - start_time
        error_body = e.read().decode('utf-8')
        try:
            error_json = json.loads(error_body)
            error_msg = error_json.get('message', str(e))
        except:
            error_msg = str(e)

        return {
            'user_id': user_id,
            'success': False,
            'error': f"Submit failed: {error_msg}",
            'time': elapsed
        }
    except URLError as e:
        elapsed = time.time() - start_time
        return {
            'user_id': user_id,
            'success': False,
            'error': f"Network error: {str(e)}",
            'time': elapsed
        }


def run_concurrency_test(url, num_users):
    """运行并发测试"""
    print(f"开始并发测试...")
    print(f"目标服务器: {url}")
    print(f"并发用户数: {num_users}")
    print("-" * 60)

    results = []
    start_time = time.time()

    # 使用线程池模拟并发用户
    with ThreadPoolExecutor(max_workers=num_users) as executor:
        futures = [
            executor.submit(submit_score, url, user_id)
            for user_id in range(1, num_users + 1)
        ]

        for future in as_completed(futures):
            result = future.result()
            results.append(result)

            status = "✓" if result['success'] else "✗"
            time_str = f"{result['time']:.3f}s" if result['time'] else "N/A"
            print(f"{status} 用户 {result['user_id']:3d}: {time_str:8s} "
                  f"{'成功' if result['success'] else result['error']}")

    total_time = time.time() - start_time

    # 统计结果
    successful = sum(1 for r in results if r['success'])
    failed = len(results) - successful
    success_times = [r['time'] for r in results if r['success'] and r['time']]

    print("-" * 60)
    print(f"\n测试结果:")
    print(f"  总请求数: {len(results)}")
    print(f"  成功: {successful} ({successful/len(results)*100:.1f}%)")
    print(f"  失败: {failed} ({failed/len(results)*100:.1f}%)")
    print(f"  总耗时: {total_time:.2f}秒")

    if success_times:
        print(f"\n响应时间统计:")
        print(f"  最快: {min(success_times):.3f}秒")
        print(f"  最慢: {max(success_times):.3f}秒")
        print(f"  平均: {sum(success_times)/len(success_times):.3f}秒")

    if failed > 0:
        print(f"\n失败原因:")
        error_counts = {}
        for r in results:
            if not r['success'] and r['error']:
                error_counts[r['error']] = error_counts.get(r['error'], 0) + 1
        for error, count in sorted(error_counts.items(), key=lambda x: x[1], reverse=True):
            print(f"  {error}: {count}次")

    # 返回错误码：如果有失败则返回1
    return 1 if failed > 0 else 0


def main():
    parser = argparse.ArgumentParser(description='打字比赛系统并发测试')
    parser.add_argument(
        '--users',
        type=int,
        default=50,
        help='并发用户数 (默认: 50)'
    )
    parser.add_argument(
        '--url',
        type=str,
        default='http://localhost:5000',
        help='服务器URL (默认: http://localhost:5000)'
    )

    args = parser.parse_args()

    if args.users < 1:
        print("错误: 用户数必须大于0", file=sys.stderr)
        sys.exit(1)

    exit_code = run_concurrency_test(args.url, args.users)
    sys.exit(exit_code)


if __name__ == '__main__':
    main()
