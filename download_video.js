const https = require('https');
const http = require('http');
const fs = require('fs');
const { URL } = require('url');

/**
 * 获取页面HTML内容
 * @param {string} pageUrl - 页面URL
 * @returns {Promise<string>}
 */
function fetchPageContent(pageUrl) {
  return new Promise((resolve, reject) => {
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en-GB;q=0.8,en;q=0.7'
      }
    };

    https.get(pageUrl, options, (response) => {
      let data = '';
      response.on('data', (chunk) => data += chunk);
      response.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

/**
 * 从页面内容中提取视频URL
 * @param {string} html - HTML内容
 * @returns {string|null}
 */
function extractVideoUrl(html) {
  // 尝试多种匹配模式
  const patterns = [
    /"video":\s*"([^"]+)"/,
    /"src":\s*"([^"]+\.mp4[^"]*)"/,
    /https?:\/\/[^"'\s]+\.mp4[^"'\s]*/g
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) {
      const url = match[1] || match[0];
      if (url.includes('.mp4')) {
        return url.replace(/\\u002F/g, '/').replace(/\\/g, '');
      }
    }
  }
  return null;
}

/**
 * 下载视频
 * @param {string} url - 视频URL
 * @param {string} outputPath - 输出文件路径
 * @param {string} referer - 引用页面
 */
function downloadVideo(url, outputPath, referer) {
  const urlObj = new URL(url);
  const protocol = urlObj.protocol === 'https:' ? https : http;

  const options = {
    headers: {
      'Accept': '*/*',
      'Accept-Encoding': 'identity;q=1, *;q=0',
      'Accept-Language': 'zh-CN,zh;q=0.9,en-GB;q=0.8,en;q=0.7',
      'Cache-Control': 'no-cache',
      'Origin': 'https://www.xinpianchang.com',
      'Pragma': 'no-cache',
      'Referer': referer,
      'Sec-CH-UA': '"Chromium";v="142", "Google Chrome";v="142", "Not_A Brand";v="99"',
      'Sec-CH-UA-Mobile': '?0',
      'Sec-CH-UA-Platform': '"Windows"',
      'Sec-Fetch-Dest': 'video',
      'Sec-Fetch-Mode': 'cors',
      'Sec-Fetch-Site': 'cross-site',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
      'Range': 'bytes=0-'
    }
  };

  console.log('\n开始下载视频...');
  console.log('URL:', url);
  console.log('保存到:', outputPath);

  protocol.get(url, options, (response) => {
    if (response.statusCode === 302 || response.statusCode === 301) {
      console.log('检测到重定向...');
      downloadVideo(response.headers.location, outputPath, referer);
      return;
    }

    if (response.statusCode !== 200 && response.statusCode !== 206) {
      console.error('下载失败，状态码:', response.statusCode);
      console.error('响应头:', response.headers);
      return;
    }

    const contentRange = response.headers['content-range'];
    const contentLength = response.headers['content-length'];
    const fileSize = contentRange 
      ? parseInt(contentRange.split('/')[1]) 
      : parseInt(contentLength || '0');

    console.log('文件大小:', (fileSize / 1024 / 1024).toFixed(2), 'MB');

    const fileStream = fs.createWriteStream(outputPath);
    let downloadedSize = 0;
    let lastUpdate = Date.now();

    response.on('data', (chunk) => {
      downloadedSize += chunk.length;
      const now = Date.now();
      if (now - lastUpdate > 500) {
        const progress = ((downloadedSize / fileSize) * 100).toFixed(2);
        process.stdout.write(`\r下载进度: ${progress}% (${(downloadedSize / 1024 / 1024).toFixed(2)}MB / ${(fileSize / 1024 / 1024).toFixed(2)}MB)`);
        lastUpdate = now;
      }
    });

    response.pipe(fileStream);

    fileStream.on('finish', () => {
      fileStream.close();
      console.log('\n✓ 下载完成！');
    });

    fileStream.on('error', (err) => {
      fs.unlink(outputPath, () => {});
      console.error('\n写入文件时出错:', err.message);
    });

  }).on('error', (err) => {
    console.error('下载出错:', err.message);
  });
}

/**
 * 主函数
 */
async function main() {
  const pageUrl = 'https://www.xinpianchang.com/a12389514?searchKw=%E4%B8%8E%E5%85%89&from=search_post_creator';
  const outputFile = 'video.mp4';

  try {
    console.log('正在获取页面内容...');
    const html = await fetchPageContent(pageUrl);
    
    console.log('正在提取视频URL...');
    const videoUrl = "https://us-xpc5.xpccdn.com/d58bbd3f-7b05-4169-8d44-52f4393a26ce.mp4?j=%7B%22userId%22%3A15931610%2C%22deviceId%22%3A%2229e483e7-1c5e-4679-9922-e28d49c02516%22%2C%22ip%22%3A%22154.83.84.23%22%7D";
    
    if (!videoUrl) {
      console.error('❌ 无法从页面中提取视频URL');
      console.log('\n请手动操作：');
      console.log('1. 打开浏览器开发者工具 (F12)');
      console.log('2. 切换到 Network 标签');
      console.log('3. 过滤 .mp4 文件');
      console.log('4. 播放视频，找到视频URL');
      console.log('5. 将URL粘贴到脚本中的 videoUrl 变量');
      return;
    }

    console.log('✓ 找到视频URL');
    downloadVideo(videoUrl, outputFile, pageUrl);

  } catch (error) {
    console.error('发生错误:', error.message);
  }
}

// 运行主函数
main();

