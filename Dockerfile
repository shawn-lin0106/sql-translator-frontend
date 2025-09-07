# 使用Nginx作为Web服务器
FROM nginx:latest

# 复制构建好的静态文件到Nginx的html目录
COPY dist/ /usr/share/nginx/html/

# 暴露80端口
EXPOSE 80

# 启动Nginx
CMD ["nginx", "-g", "daemon off;"]