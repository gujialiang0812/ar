import cv2
import mediapipe as mp
import numpy as np
from typing import Dict, List, Optional, Tuple
import logging
from functools import lru_cache

from app.core.config import settings

logger = logging.getLogger(__name__)

class PoseExtractor:
    """姿态提取器"""
    
    def __init__(self):
        """初始化姿态提取器"""
        # 初始化Mediapipe姿态模型
        self.mp_pose = mp.solutions.pose
        self.pose = self.mp_pose.Pose(
            static_image_mode=False,
            model_complexity=settings.POSE_MODEL_COMPLEXITY,
            enable_segmentation=False,
            min_detection_confidence=settings.MIN_DETECTION_CONFIDENCE,
            min_tracking_confidence=settings.MIN_TRACKING_CONFIDENCE
        )
        self.mp_drawing = mp.solutions.drawing_utils
        self.mp_drawing_styles = mp.solutions.drawing_styles
        
        # 关键点名称映射
        self.keypoint_names = {
            0: "nose",
            1: "left_eye_inner",
            2: "left_eye",
            3: "left_eye_outer",
            4: "right_eye_inner",
            5: "right_eye",
            6: "right_eye_outer",
            7: "left_ear",
            8: "right_ear",
            9: "mouth_left",
            10: "mouth_right",
            11: "left_shoulder",
            12: "right_shoulder",
            13: "left_elbow",
            14: "right_elbow",
            15: "left_wrist",
            16: "right_wrist",
            17: "left_pinky",
            18: "right_pinky",
            19: "left_index",
            20: "right_index",
            21: "left_thumb",
            22: "right_thumb",
            23: "left_hip",
            24: "right_hip",
            25: "left_knee",
            26: "right_knee",
            27: "left_ankle",
            28: "right_ankle",
            29: "left_heel",
            30: "right_heel",
            31: "left_foot_index",
            32: "right_foot_index"
        }
        
        logger.info("姿态提取器初始化完成")
    
    def process_frame(self, frame: np.ndarray) -> Optional[Dict]:
        """处理单帧，返回33个关键点
        
        Args:
            frame: 输入视频帧
            
        Returns:
            包含33个关键点的字典，格式为：
            {
                "left_shoulder": [x, y, z],
                "right_shoulder": [x, y, z],
                ...
            }
        """
        try:
            # 转换为RGB格式
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # 处理帧
            results = self.pose.process(rgb_frame)
            
            if not results.pose_landmarks:
                return None
            
            # 提取关键点
            keypoints = self._extract_keypoints(results.pose_landmarks)
            
            return keypoints
            
        except Exception as e:
            logger.error(f"处理帧时出错: {str(e)}")
            return None
    
    def _extract_keypoints(self, pose_landmarks) -> Dict:
        """从Mediapipe结果中提取关键点
        
        Args:
            pose_landmarks: Mediapipe姿态关键点结果
            
        Returns:
            格式化的关键点字典
        """
        keypoints = {}
        
        for idx, landmark in enumerate(pose_landmarks.landmark):
            if idx in self.keypoint_names:
                name = self.keypoint_names[idx]
                # 存储(x, y, z)坐标
                keypoints[name] = [
                    float(landmark.x),
                    float(landmark.y),
                    float(landmark.z)
                ]
        
        return keypoints
    
    def draw_keypoints(self, frame: np.ndarray, keypoints: Dict) -> np.ndarray:
        """在帧上绘制关键点
        
        Args:
            frame: 输入视频帧
            keypoints: 关键点字典
            
        Returns:
            绘制了关键点的帧
        """
        try:
            # 创建一个空白的landmark列表
            landmarks = []
            
            for idx, name in self.keypoint_names.items():
                if name in keypoints:
                    x, y, z = keypoints[name]
                    # 创建landmark对象
                    landmark = self.mp_pose.PoseLandmark(idx).value
                    # 注意：这里需要将归一化坐标转换为像素坐标
                    h, w, _ = frame.shape
                    pixel_x, pixel_y = int(x * w), int(y * h)
                    # 绘制关键点
                    cv2.circle(frame, (pixel_x, pixel_y), 5, (0, 255, 0), -1)
            
            return frame
            
        except Exception as e:
            logger.error(f"绘制关键点时出错: {str(e)}")
            return frame
    
    def close(self):
        """关闭姿态提取器，释放资源"""
        try:
            self.pose.close()
            logger.info("姿态提取器已关闭")
        except Exception as e:
            logger.error(f"关闭姿态提取器时出错: {str(e)}")
