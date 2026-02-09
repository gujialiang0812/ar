import numpy as np
from typing import Dict, List, Optional
import logging

logger = logging.getLogger(__name__)

class MetricsCalculator:
    """指标计算和差异对比引擎"""
    
    def __init__(self):
        """初始化指标计算引擎"""
        # 标准动作指标
        self.standard_metrics = {
            "arm_angle": 120.0,  # 手臂角度（度）
            "torso_tilt": 15.0,  # 躯干倾斜度（度）
            "stroke_length": 1.0,  # 划水长度（归一化单位）
            "wrist_velocity": 0.5,  # 手腕速度（归一化单位）
            "elbow_position": 0.3  # 肘部位置（归一化单位）
        }
        
        # 指标阈值
        self.thresholds = {
            "arm_angle": 10.0,  # 手臂角度阈值（度）
            "torso_tilt": 5.0,  # 躯干倾斜度阈值（度）
            "stroke_length": 0.1,  # 划水长度阈值
            "wrist_velocity": 0.1,  # 手腕速度阈值
            "elbow_position": 0.05  # 肘部位置阈值
        }
        
        logger.info("指标计算引擎初始化完成")
    
    def calculate_metrics(self, keypoints: Dict) -> Dict:
        """计算各项指标
        
        Args:
            keypoints: 关键点字典
            
        Returns:
            包含各项指标的字典
        """
        metrics = {}
        
        try:
            # 计算手臂角度
            arm_angle = self.calculate_arm_angle(keypoints)
            if arm_angle is not None:
                metrics["arm_angle"] = arm_angle
            
            # 计算躯干倾斜度
            torso_tilt = self.calculate_torso_tilt(keypoints)
            if torso_tilt is not None:
                metrics["torso_tilt"] = torso_tilt
            
            # 计算划水长度
            stroke_length = self.calculate_stroke_length(keypoints)
            if stroke_length is not None:
                metrics["stroke_length"] = stroke_length
            
            # 计算手腕速度（这里简化处理，实际应该使用历史数据）
            metrics["wrist_velocity"] = 0.5
            
            # 计算肘部位置
            elbow_position = self.calculate_elbow_position(keypoints)
            if elbow_position is not None:
                metrics["elbow_position"] = elbow_position
            
        except Exception as e:
            logger.error(f"计算指标时出错: {str(e)}")
        
        return metrics
    
    def calculate_arm_angle(self, keypoints: Dict) -> Optional[float]:
        """计算手臂角度（肩-肘-腕）
        
        Args:
            keypoints: 关键点字典
            
        Returns:
            手臂角度（度）
        """
        try:
            # 提取关键点
            shoulder = keypoints.get("right_shoulder")
            elbow = keypoints.get("right_elbow")
            wrist = keypoints.get("right_wrist")
            
            if None in [shoulder, elbow, wrist]:
                return None
            
            # 计算向量
            v1 = np.array(elbow) - np.array(shoulder)
            v2 = np.array(wrist) - np.array(elbow)
            
            # 计算夹角
            cos_angle = np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2))
            cos_angle = np.clip(cos_angle, -1.0, 1.0)  # 确保值在有效范围内
            angle = np.degrees(np.arccos(cos_angle))
            
            return float(angle)
            
        except Exception as e:
            logger.error(f"计算手臂角度时出错: {str(e)}")
            return None
    
    def calculate_torso_tilt(self, keypoints: Dict) -> Optional[float]:
        """计算躯干倾斜度
        
        Args:
            keypoints: 关键点字典
            
        Returns:
            躯干倾斜度（度）
        """
        try:
            # 提取关键点
            shoulder = keypoints.get("right_shoulder")
            hip = keypoints.get("right_hip")
            
            if None in [shoulder, hip]:
                return None
            
            # 计算向量
            torso_vector = np.array(hip) - np.array(shoulder)
            vertical_vector = np.array([0, 1, 0])  # 垂直方向向量
            
            # 计算夹角
            cos_angle = np.dot(torso_vector, vertical_vector) / np.linalg.norm(torso_vector)
            cos_angle = np.clip(cos_angle, -1.0, 1.0)
            angle = np.degrees(np.arccos(cos_angle))
            
            return float(angle)
            
        except Exception as e:
            logger.error(f"计算躯干倾斜度时出错: {str(e)}")
            return None
    
    def calculate_stroke_length(self, keypoints: Dict) -> Optional[float]:
        """计算划水长度
        
        Args:
            keypoints: 关键点字典
            
        Returns:
            划水长度（归一化单位）
        """
        try:
            # 提取关键点
            shoulder = keypoints.get("right_shoulder")
            wrist = keypoints.get("right_wrist")
            
            if None in [shoulder, wrist]:
                return None
            
            # 计算肩到腕的距离
            distance = np.linalg.norm(np.array(wrist) - np.array(shoulder))
            
            return float(distance)
            
        except Exception as e:
            logger.error(f"计算划水长度时出错: {str(e)}")
            return None
    
    def calculate_elbow_position(self, keypoints: Dict) -> Optional[float]:
        """计算肘部位置
        
        Args:
            keypoints: 关键点字典
            
        Returns:
            肘部位置（归一化单位）
        """
        try:
            # 提取关键点
            shoulder = keypoints.get("right_shoulder")
            hip = keypoints.get("right_hip")
            elbow = keypoints.get("right_elbow")
            
            if None in [shoulder, hip, elbow]:
                return None
            
            # 计算肩到髋的距离
            shoulder_hip_distance = np.linalg.norm(np.array(hip) - np.array(shoulder))
            
            # 计算肘到肩-髋连线的垂直距离
            # 这里简化处理，实际应该计算点到线的距离
            elbow_shoulder_distance = np.linalg.norm(np.array(elbow) - np.array(shoulder))
            
            # 归一化处理
            normalized_position = elbow_shoulder_distance / shoulder_hip_distance
            
            return float(normalized_position)
            
        except Exception as e:
            logger.error(f"计算肘部位置时出错: {str(e)}")
            return None
    
    def compare_with_standard(self, user_metrics: Dict) -> Dict:
        """与标准动作对比
        
        Args:
            user_metrics: 用户动作指标
            
        Returns:
            包含差异分析的字典
        """
        differences = {}
        
        try:
            for key in self.standard_metrics:
                if key in user_metrics:
                    user_value = user_metrics[key]
                    standard_value = self.standard_metrics[key]
                    threshold = self.thresholds.get(key, 0.0)
                    
                    # 计算差异
                    diff = user_value - standard_value
                    diff_percent = (diff / standard_value) * 100 if standard_value != 0 else 0
                    
                    # 判断状态
                    status = "good" if abs(diff) < threshold else "needs_improvement"
                    
                    differences[key] = {
                        "value": float(diff),
                        "percent": float(diff_percent),
                        "status": status
                    }
            
        except Exception as e:
            logger.error(f"对比标准动作时出错: {str(e)}")
        
        return differences
    
    def load_standard_metrics(self, metrics: Dict):
        """加载标准动作指标
        
        Args:
            metrics: 标准动作指标字典
        """
        self.standard_metrics.update(metrics)
        logger.info("标准动作指标已更新")
