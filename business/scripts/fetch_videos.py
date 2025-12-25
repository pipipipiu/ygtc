"""
新片场视频数据爬取脚本
获取指定用户的所有视频信息并整合到一个JSON文件
"""

import requests
import json
import time
from typing import List, Dict, Optional

# 配置常量
USER_ID = "10100963"
BASE_URL = "https://www.xinpianchang.com/api/xpc/v2/user/{}/articles"
MEDIA_URL = "https://mod-api.xinpianchang.com/mod/api/v2/media/{}?appKey=61a2f329348b3bf77"
OUTPUT_FILE = "business/data/videos_data.json"

# 请求头配置
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json',
    'Referer': 'https://www.xinpianchang.com/'
}


def fetch_user_articles(user_id: str, page: int = 1) -> Optional[Dict]:
    """
    获取用户的作品列表
    
    Args:
        user_id: 用户ID
        page: 页码
        
    Returns:
        API响应数据
    """
    url = BASE_URL.format(user_id)
    params = {
        'badge': '',
        'cate_id': 0,
        'order': 'default',
        'page': page,
        'public_status': 0,
        'role_id': ''
    }
    
    try:
        response = requests.get(url, params=params, headers=HEADERS, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as e:
        print(f"获取第 {page} 页数据失败: {e}")
        return None


def fetch_video_detail(vid: str) -> Optional[Dict]:
    """
    获取视频详细信息
    
    Args:
        vid: 视频ID
        
    Returns:
        视频详细数据
    """
    url = MEDIA_URL.format(vid)
    
    try:
        response = requests.get(url, headers=HEADERS, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        if data.get('status') == 0 and 'data' in data:
            return data['data']
        else:
            print(f"视频 {vid} 数据获取失败: {data.get('message', '未知错误')}")
            return None
    except requests.RequestException as e:
        print(f"获取视频 {vid} 详情失败: {e}")
        return None


def extract_video_info(video_data: Dict) -> Optional[Dict]:
    """
    提取需要的视频信息
    
    Args:
        video_data: 视频详细数据
        
    Returns:
        提取后的数据字典
    """
    try:
        # 查找720p的视频URL
        url_720p = ""
        progressive = video_data.get('resource', {}).get('progressive', [])
        for item in progressive:
            if item.get('quality') == '720p':
                url_720p = item.get('url', '')
                break
        
        return {
            'vid': video_data.get('mid', ''),
            'title': video_data.get('title', ''),
            'cover': video_data.get('cover', ''),
            'categories': video_data.get('categories', []),
            'keywords': video_data.get('keywords', []),
            'url_720p': url_720p,
            'duration': video_data.get('duration', 0),
            'createdAt': video_data.get('createdAt', '')
        }
    except Exception as e:
        print(f"提取视频信息失败: {e}")
        return None


def fetch_all_videos(user_id: str) -> List[Dict]:
    """
    获取用户的所有视频信息
    
    Args:
        user_id: 用户ID
        
    Returns:
        所有视频信息列表
    """
    all_videos = []
    page = 1
    total_pages = None
    
    print(f"开始爬取用户 {user_id} 的视频数据...")
    
    while True:
        print(f"\n正在获取第 {page} 页...")
        
        # 获取文章列表
        articles_data = fetch_user_articles(user_id, page)
        if not articles_data or articles_data.get('status') != 0:
            print("获取文章列表失败，停止爬取")
            break
        
        data = articles_data.get('data', {})
        article_list = data.get('list', [])
        
        # 计算总页数
        if total_pages is None:
            total = data.get('total', 0)
            page_size = data.get('page_size', 10)
            total_pages = (total + page_size - 1) // page_size
            print(f"共有 {total} 个视频，预计 {total_pages} 页")
        
        if not article_list:
            print("当前页没有数据，停止爬取")
            break
        
        # 遍历每个视频
        for idx, article in enumerate(article_list, 1):
            vid = article.get('vid')
            if not vid:
                continue
            
            print(f"  [{idx}/{len(article_list)}] 正在获取视频 {vid} 的详细信息...")
            
            # 获取视频详情
            video_detail = fetch_video_detail(vid)
            if video_detail:
                video_info = extract_video_info(video_detail)
                if video_info:
                    all_videos.append(video_info)
                    print(f"    ✓ 成功: {video_info.get('title', 'N/A')}")
                else:
                    print(f"    ✗ 提取信息失败")
            else:
                print(f"    ✗ 获取详情失败")
            
            # 避免请求过快
            time.sleep(0.5)
        
        # 检查是否还有下一页
        if page >= total_pages or not data.get('next_page_url'):
            print("\n已到达最后一页")
            break
        
        page += 1
        time.sleep(1)  # 页面间隔稍长一些
    
    return all_videos


def save_to_json(data: List[Dict], filename: str):
    """
    保存数据到JSON文件
    
    Args:
        data: 要保存的数据
        filename: 文件名
    """
    try:
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump({
                'total': len(data),
                'videos': data
            }, f, ensure_ascii=False, indent=2)
        print(f"\n数据已保存到 {filename}")
        print(f"共保存 {len(data)} 个视频信息")
    except Exception as e:
        print(f"保存文件失败: {e}")


def main():
    """主函数"""
    print("=" * 60)
    print("新片场视频数据爬取工具")
    print("=" * 60)
    
    # 获取所有视频数据
    videos = fetch_all_videos(USER_ID)
    
    if videos:
        # 保存到JSON文件
        save_to_json(videos, OUTPUT_FILE)
        
        # 打印统计信息
        print("\n" + "=" * 60)
        print("爬取完成！统计信息：")
        print(f"  - 总视频数: {len(videos)}")
        print(f"  - 有720p链接: {sum(1 for v in videos if v.get('url_720p'))}")
        print(f"  - 输出文件: {OUTPUT_FILE}")
        print("=" * 60)
    else:
        print("\n未获取到任何视频数据")


if __name__ == "__main__":
    main()

