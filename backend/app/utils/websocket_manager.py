from fastapi import WebSocket
from typing import List, Dict, Any
import asyncio
import logging

logger = logging.getLogger(__name__)

class ConnectionManager:
    """WebSocket连接管理器"""
    
    def __init__(self):
        """初始化连接管理器"""
        # 活动连接列表
        self.active_connections: List[WebSocket] = []
        # 连接计数器
        self.connection_count = 0
        # 最大连接数
        self.max_connections = 100
        
        logger.info("WebSocket连接管理器初始化完成")
    
    async def connect(self, websocket: WebSocket):
        """接受WebSocket连接
        
        Args:
            websocket: WebSocket连接对象
        """
        # 检查连接数限制
        if self.connection_count >= self.max_connections:
            await websocket.close(code=1008, reason="连接数超过限制")
            return
        
        # 接受连接
        await websocket.accept()
        
        # 添加到活动连接列表
        self.active_connections.append(websocket)
        self.connection_count += 1
        
        logger.info(f"新的WebSocket连接已建立，当前连接数: {self.connection_count}")
    
    def disconnect(self, websocket: WebSocket):
        """断开WebSocket连接
        
        Args:
            websocket: WebSocket连接对象
        """
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            self.connection_count -= 1
            logger.info(f"WebSocket连接已断开，当前连接数: {self.connection_count}")
    
    async def send_personal_message(self, message: Dict[str, Any], websocket: WebSocket):
        """发送个人消息
        
        Args:
            message: 消息内容
            websocket: WebSocket连接对象
        """
        try:
            await websocket.send_json(message)
        except Exception as e:
            logger.error(f"发送消息时出错: {str(e)}")
            self.disconnect(websocket)
    
    async def broadcast(self, message: Dict[str, Any]):
        """广播消息给所有连接
        
        Args:
            message: 消息内容
        """
        disconnected = []
        
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"广播消息时出错: {str(e)}")
                disconnected.append(connection)
        
        # 清理断开的连接
        for connection in disconnected:
            self.disconnect(connection)
    
    async def send_bulk_messages(self, messages: Dict[WebSocket, Dict[str, Any]]):
        """批量发送消息
        
        Args:
            messages: 连接到消息的映射
        """
        tasks = []
        
        for websocket, message in messages.items():
            if websocket in self.active_connections:
                task = self.send_personal_message(message, websocket)
                tasks.append(task)
        
        if tasks:
            await asyncio.gather(*tasks)
    
    def get_connection_count(self) -> int:
        """获取当前连接数
        
        Returns:
            当前连接数
        """
        return self.connection_count
    
    def is_connected(self, websocket: WebSocket) -> bool:
        """检查连接是否活动
        
        Args:
            websocket: WebSocket连接对象
            
        Returns:
            是否活动
        """
        return websocket in self.active_connections
