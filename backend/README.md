# 龙舟动作智能教练系统后端

## 项目介绍

龙舟动作智能教练系统后端是一个基于FastAPI的高性能姿态提取、动作识别和差异分析服务，通过WebSocket提供实时分析，通过REST API提供历史数据管理。该系统使用OpenCV + Mediapipe进行计算机视觉处理，使用NumPy + SciPy + Pandas进行数据处理，使用WebSocket + ASGI提供实时通信，使用SQLite/PostgreSQL存储数据，使用Celery + Redis处理异步任务。

## 技术栈

- **Web框架**：FastAPI（异步支持）
- **计算机视觉**：OpenCV + Mediapipe
- **数据处理**：NumPy + SciPy + Pandas
- **实时通信**：WebSocket + ASGI
- **数据库**：SQLite（开发）/ PostgreSQL（生产）
- **任务队列**：Celery + Redis（用于异步处理）
- **容器化**：Docker
- **测试**：Pytest + 视频测试集

## 项目结构

```
backend/
├── app/
│   ├── api/            # API路由和端点
│   ├── core/           # 核心配置和工具
│   ├── models/         # 数据库模型
│   ├── schemas/        # 数据验证模式
│   ├── services/       # 业务逻辑服务
│   ├── algorithms/     # 核心算法模块
│   ├── tasks/          # Celery任务
│   └── utils/          # 工具函数
├── tests/              # 测试代码
├── docker/             # Docker配置
├── docs/               # 文档
├── uploads/            # 上传文件存储
├── logs/               # 日志文件
├── main.py             # 应用入口
├── celery_app.py       # Celery应用
├── requirements.txt    # 依赖列表
├── pyproject.toml      # Poetry配置
├── .env.example        # 环境变量示例
└── README.md           # 项目说明
```

## 核心功能

### 1. WebSocket实时分析服务
- **端点**：`/ws/analyze`
- **功能**：接收视频帧，实时返回分析结果
- **消息格式**：
  - 客户端发送: `{ "frame": "base64_jpeg", "timestamp": 123456 }`
  - 服务端返回: `{ "keypoints": [...], "action": "entry", "metrics": {...}, "differences": {...} }`

### 2. REST API服务
- **认证**：JWT token认证
- **用户管理**：注册、登录、个人信息管理
- **训练记录**：创建、查询、更新、删除训练记录
- **分析结果**：查询分析结果，获取历史数据
- **标准动作**：管理标准动作库，上传标准视频
- **视频处理**：上传视频，异步处理，获取结果

### 3. 核心算法
- **姿态提取**：使用Mediapipe提取33个关键点
- **动作识别**：基于规则的周期检测，识别入浆、划水、出浆三个阶段
- **差异分析**：与标准动作对比，计算差异，生成改进建议

### 4. 异步任务系统
- **视频批处理**：处理长视频文件，生成详细分析报告
- **报告生成**：生成PDF或Excel格式的分析报告
- **数据导出**：导出历史训练数据

## 安装与运行

### 1. 环境准备

- Python 3.9+
- PostgreSQL 14+
- Redis 7+
- Docker（可选）

### 2. 安装依赖

```bash
# 使用Poetry
poetry install

# 或使用pip
pip install -r requirements.txt
```

### 3. 配置环境变量

```bash
# 复制环境变量示例文件
cp .env.example .env

# 编辑.env文件，配置数据库连接等参数
```

### 4. 初始化数据库

```bash
# 创建数据库表
python -m app.core.database init

# 或运行数据库迁移
alembic upgrade head
```

### 5. 运行服务

```bash
# 启动FastAPI服务
python main.py

# 启动Celery worker
celery -A celery_app worker --loglevel=info

# 启动Celery beat（可选，用于定时任务）
celery -A celery_app beat --loglevel=info
```

### 6. Docker运行

```bash
# 构建Docker镜像
docker build -t dragon-boat-coach .

# 运行Docker容器
docker run -d --name dragon-boat-coach -p 8000:8000 dragon-boat-coach
```

## API文档

启动服务后，可以通过以下地址访问API文档：

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 测试

```bash
# 运行测试
pytest

# 运行特定测试
pytest tests/test_algorithms.py

# 运行测试并生成覆盖率报告
pytest --cov=app tests/
```

## 性能优化

1. **帧处理缓存**：LRU缓存最近处理结果
2. **批处理优化**：使用numpy向量化计算
3. **WebSocket连接池**：管理大量并发连接
4. **GPU加速**：支持CUDA的Mediapipe模型
5. **异步处理**：使用FastAPI的异步特性

## 监控与日志

- **Prometheus指标**：请求数、延迟、准确率
- **结构化日志**：JSON格式，ELK可读
- **错误追踪**：Sentry集成
- **健康检查**：`/health`端点

## 安全措施

- **JWT认证**：使用JSON Web Token进行身份认证
- **HTTPS**：生产环境使用HTTPS加密传输
- **输入验证**：使用Pydantic进行数据验证
- **权限控制**：基于角色的访问控制
- **速率限制**：防止API滥用

## 开发指南

### 代码风格

- 使用Black进行代码格式化
- 使用Flake8进行代码检查
- 使用MyPy进行类型检查

### 提交规范

- 使用Conventional Commits规范
- 提交前运行测试
- 提交前运行代码格式化和检查

## 部署指南

### 开发环境

- 使用SQLite数据库
- 开发模式运行FastAPI
- 本地Redis和Celery

### 生产环境

- 使用PostgreSQL数据库
- 生产模式运行FastAPI
- 使用Docker容器化部署
- 使用Nginx作为反向代理
- 使用Let's Encrypt获取HTTPS证书

## 许可证

MIT License

## 联系方式

- 项目维护者：Your Name
- 邮箱：your.email@example.com
- 项目地址：https://github.com/yourusername/dragon-boat-coach
