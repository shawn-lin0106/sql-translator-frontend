# SQL翻译工具Kubernetes部署指南

本指南将详细介绍如何将SQL翻译工具前端应用容器化并部署到Kubernetes集群中。

## 目录
- [前提条件](#前提条件)
- [步骤1: 构建Docker镜像](#步骤1-构建docker镜像)
- [步骤2: 推送镜像到镜像仓库(可选)](#步骤2-推送镜像到镜像仓库可选)
- [步骤3: 部署到Kubernetes](#步骤3-部署到kubernetes)
- [步骤4: 验证部署](#步骤4-验证部署)
- [高级配置](#高级配置)
- [常见问题解决](#常见问题解决)

## 前提条件
在开始部署前，请确保您已安装以下工具：
- Docker
- Kubernetes集群(如Minikube、K3s或云提供商的K8s服务)
- kubectl命令行工具

## 步骤1: 构建Docker镜像

1. 首先，确保您在项目的根目录中：
```bash
cd d:\git-project\sql-translator-frontend
```

2. 执行Docker构建命令，创建应用的Docker镜像：
```bash
docker build -t sql-translator-frontend:latest .
```

3. 验证镜像是否成功构建：
```bash
docker images | grep sql-translator-frontend
```

## 步骤2: 推送镜像到镜像仓库(可选)
如果您的Kubernetes集群无法直接访问本地构建的镜像，您需要将镜像推送到公共或私有镜像仓库。

### 使用Docker Hub
1. 登录Docker Hub：
```bash
docker login
```

2. 标记镜像：
```bash
docker tag sql-translator-frontend:latest <your-dockerhub-username>/sql-translator-frontend:latest
```

3. 推送镜像：
```bash
docker push <your-dockerhub-username>/sql-translator-frontend:latest
```

4. 更新k8s-deployment.yaml中的镜像引用：
```yaml
image: <your-dockerhub-username>/sql-translator-frontend:latest
```

## 步骤3: 部署到Kubernetes

1. 应用部署配置：
```bash
kubectl apply -f k8s-deployment.yaml
```

2. 应用服务配置：
```bash
kubectl apply -f k8s-service.yaml
```

## 步骤4: 验证部署

1. 检查Pod状态：
```bash
kubectl get pods -l app=sql-translator-frontend
```

2. 查看部署状态：
```bash
kubectl describe deployment sql-translator-frontend
```

3. 获取Service信息：
```bash
kubectl get service sql-translator-frontend-service
```

4. 访问应用：
   - 如果使用LoadBalancer类型，等待外部IP分配完成后访问该IP
   - 如果是Minikube，可以使用`minikube service sql-translator-frontend-service`命令打开应用
   - 如果是本地集群，可以使用端口转发：
     ```bash
     kubectl port-forward service/sql-translator-frontend-service 8080:80
     ```
     然后通过http://localhost:8080访问

## 高级配置

### 调整副本数量
如需增加或减少应用实例数量，修改k8s-deployment.yaml中的`replicas`值：
```yaml
replicas: 3  # 修改为所需的副本数量
```

### 资源限制
根据应用需求调整资源请求和限制：
```yaml
resources:
  requests:
    cpu: "200m"  # 请求的CPU资源
    memory: "256Mi"  # 请求的内存资源
  limits:
    cpu: "1000m"  # 最大CPU限制
    memory: "512Mi"  # 最大内存限制
```

### 环境变量
如需添加环境变量，在deployment.yaml中添加：
```yaml
env:
  - name: ENV_VARIABLE_NAME
    value: "value"
```

## 常见问题解决

### Pod无法启动
检查Pod事件和日志：
```bash
kubectl describe pod <pod-name>
kubectl logs <pod-name>
```

### 无法访问应用
确认Service配置和网络策略，检查防火墙设置。

### 资源不足
如果Pod因资源不足而无法调度，考虑增加节点资源或调整资源限制。

## 扩展说明
本部署方案使用了两阶段构建的Dockerfile，首先在Node.js环境中构建应用，然后将构建产物部署到Nginx服务器中，这种方式可以减小最终镜像的体积并提高运行效率。

对于生产环境部署，建议考虑以下额外措施：
- 使用更详细的健康检查配置
- 实现持久化存储(如需保存用户数据)
- 配置HTTPS
- 实施CI/CD流水线自动化部署
- 使用Ingress代替LoadBalancer(如果集群支持)