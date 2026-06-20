const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  // 기본 경로를 index.html로 설정
  let urlPath = req.url.split('?')[0];
  let filePath = urlPath === '/' ? './index.html' : '.' + urlPath;
  
  // 한글 경로 디코딩 (예: 폴더명이나 파일명에 한글이 있는 경우)
  try {
    filePath = decodeURIComponent(filePath);
  } catch (e) {
    // 디코딩 실패 시 원래 경로 사용
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  
  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>404 파일을 찾을 수 없습니다.</h1>', 'utf-8');
      } else {
        res.writeHead(500);
        res.end(`서버 에러: ${err.code}`);
      }
    } else {
      res.writeHead(200, { 
        'Content-Type': contentType + '; charset=utf-8',
        'Access-Control-Allow-Origin': '*' 
      });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  EduSpace Stylist 로컬 서버가 시작되었습니다.`);
  console.log(`  주소: http://localhost:${PORT}`);
  console.log(`  단독 실행 버전: http://localhost:${PORT}/index_standalone.html`);
  console.log(`==================================================`);
});
