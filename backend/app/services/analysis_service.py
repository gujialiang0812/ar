import os
import json
import logging
from typing import Dict, List, Optional
from datetime import datetime

from app.core.config import settings
from app.algorithms.pose_extractor import PoseExtractor
from app.algorithms.action_recognizer import ActionRecognizer
from app.algorithms.metrics_calculator import MetricsCalculator

logger = logging.getLogger(__name__)

class AnalysisService:
    """分析服务"""
    
    def __init__(self):
        """初始化分析服务"""
        # 算法实例
        self.pose_extractor = PoseExtractor()
        self.action_recognizer = ActionRecognizer()
        self.metrics_calculator = MetricsCalculator()
        
        # 标准动作数据
        self.standard_actions = {}
        
        # 分析任务缓存
        self.analysis_cache = {}
        
        logger.info("分析服务初始化完成")
    
    def load_standard_actions(self):
        """加载标准动作数据"""
        try:
            # 从文件加载标准动作数据
            standard_actions_path = os.path.join(settings.UPLOAD_DIR, "standard_actions.json")
            
            if os.path.exists(standard_actions_path):
                with open(standard_actions_path, "r", encoding="utf-8") as f:
                    self.standard_actions = json.load(f)
                logger.info(f"加载了{len(self.standard_actions)}个标准动作")
            else:
                # 默认标准动作
                self.standard_actions = {
                    "default": {
                        "name": "默认标准动作",
                        "description": "默认的龙舟划桨标准动作",
                        "metrics": {
                            "arm_angle": 120.0,
                            "torso_tilt": 15.0,
                            "stroke_length": 1.0,
                            "wrist_velocity": 0.5,
                            "elbow_position": 0.3
                        },
                        "created_at": datetime.now().isoformat()
                    }
                }
                # 保存默认标准动作
                self.save_standard_actions()
                logger.info("创建了默认标准动作")
                
        except Exception as e:
            logger.error(f"加载标准动作时出错: {str(e)}")
    
    def save_standard_actions(self):
        """保存标准动作数据"""
        try:
            standard_actions_path = os.path.join(settings.UPLOAD_DIR, "standard_actions.json")
            
            with open(standard_actions_path, "w", encoding="utf-8") as f:
                json.dump(self.standard_actions, f, ensure_ascii=False, indent=2)
            
            logger.info("标准动作数据已保存")
            
        except Exception as e:
            logger.error(f"保存标准动作时出错: {str(e)}")
    
    def add_standard_action(self, name: str, description: str, metrics: Dict) -> str:
        """添加标准动作
        
        Args:
            name: 标准动作名称
            description: 标准动作描述
            metrics: 标准动作指标
            
        Returns:
            标准动作ID
        """
        action_id = f"action_{len(self.standard_actions) + 1}"
        
        self.standard_actions[action_id] = {
            "name": name,
            "description": description,
            "metrics": metrics,
            "created_at": datetime.now().isoformat()
        }
        
        # 保存标准动作
        self.save_standard_actions()
        
        # 更新指标计算器的标准指标
        self.metrics_calculator.load_standard_metrics(metrics)
        
        logger.info(f"添加了新的标准动作: {name}")
        
        return action_id
    
    def get_standard_action(self, action_id: str) -> Optional[Dict]:
        """获取标准动作
        
        Args:
            action_id: 标准动作ID
            
        Returns:
            标准动作数据
        """
        return self.standard_actions.get(action_id, self.standard_actions.get("default"))
    
    def analyze_frame(self, frame, action_id: str = "default") -> Dict:
        """分析单帧
        
        Args:
            frame: 视频帧
            action_id: 标准动作ID
            
        Returns:
            分析结果
        """
        result = {}
        
        try:
            # 提取姿态
            keypoints = self.pose_extractor.process_frame(frame)
            
            if not keypoints:
                result["error"] = "无法识别姿态"
                return result
            
            # 计算指标
            metrics = self.metrics_calculator.calculate_metrics(keypoints)
            
            # 识别动作
            action_result = self.action_recognizer.detect_cycle(keypoints)
            
            # 获取标准动作
            standard_action = self.get_standard_action(action_id)
            
            # 与标准动作对比
            differences = self.metrics_calculator.compare_with_standard(metrics)
            
            # 构建结果
            result = {
                "keypoints": keypoints,
                "action": action_result["action"],
                "confidence": action_result["confidence"],
                "metrics": metrics,
                "differences": differences,
                "standard_action": standard_action["name"]
            }
            
        except Exception as e:
            logger.error(f"分析帧时出错: {str(e)}")
            result["error"] = str(e)
        
        return result
    
    def cache_analysis_result(self, frame_hash: str, result: Dict):
        """缓存分析结果
        
        Args:
            frame_hash: 帧的哈希值
            result: 分析结果
        """
        # 限制缓存大小
        if len(self.analysis_cache) > settings.FRAME_PROCESSING_CACHE_SIZE:
            # 移除最早的缓存
            oldest_key = next(iter(self.analysis_cache))
            del self.analysis_cache[oldest_key]
        
        self.analysis_cache[frame_hash] = result
    
    def get_cached_analysis(self, frame_hash: str) -> Optional[Dict]:
        """获取缓存的分析结果
        
        Args:
            frame_hash: 帧的哈希值
            
        Returns:
            分析结果
        """
        return self.analysis_cache.get(frame_hash)
