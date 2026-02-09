import os
from celery import Celery
from app.core.config import settings

# 创建Celery应用实例
celery_app = Celery(
    "dragon_boat_coach",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.tasks.video_processing"]
)

# 配置Celery
celery_app.conf.update(
    # 任务序列化设置
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Asia/Shanghai",
    enable_utc=True,
    
    # 任务执行设置
    worker_concurrency=4,  # 并发任务数
    worker_prefetch_multiplier=1,  # 预取任务数
    task_acks_late=True,  # 任务完成后再确认
    
    # 任务过期设置
    task_time_limit=3600,  # 任务超时时间（秒）
    task_soft_time_limit=3000,  # 任务软超时时间（秒）
    
    # 任务路由设置
    task_routes={
        "app.tasks.video_processing.process_video_task": {
            "queue": "video_processing"
        }
    },
    
    # 任务队列设置
    task_queues=[
        {
            "name": "video_processing",
            "routing_key": "video_processing",
        }
    ],
    
    # 监控设置
    worker_send_task_events=True,
    task_send_sent_event=True,
    
    # 日志设置
    worker_log_format="%(asctime)s - %(levelname)s - %(message)s",
    worker_task_log_format="%(asctime)s - %(levelname)s - [%(task_name)s(%(task_id)s)] %(message)s",
)

# 启动时的配置
@celery_app.on_after_configure.connect
def setup_periodic_tasks(sender, **kwargs):
    """设置周期性任务"""
    # 这里可以添加周期性任务，例如清理过期的分析结果
    # sender.add_periodic_task(
    #     3600,  # 每小时执行一次
    #     cleanup_old_analysis.s(),
    #     name="cleanup_old_analysis"
    # )

if __name__ == "__main__":
    celery_app.start()
