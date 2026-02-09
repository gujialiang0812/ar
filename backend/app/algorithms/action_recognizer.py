import numpy as np
from scipy.signal import find_peaks
from typing import Dict, List, Optional
import logging
from collections import deque

logger = logging.getLogger(__name__)

class ActionRecognizer:
    """动作识别引擎"""
    
    def __init__(self):
        """初始化动作识别引擎"""
        # 状态管理
        self.state = "idle"
        self.cycle_count = 0
        
        # 历史数据存储
        self.wrist_history = deque(maxlen=100)  # 存储手腕位置历史
        self.elbow_history = deque(maxlen=100)  # 存储肘部位置历史
        self.shoulder_history = deque(maxlen=100)  # 存储肩部位置历史
        
        # 动作阶段阈值
        self.entry_threshold = 0.1
        self.pull_threshold = 0.2
        self.exit_threshold = 0.1
        
        # 周期检测参数
        self.min_cycle_length = 30  # 最小周期长度（帧数）
        self.min_prominence = 0.1  # 最小波峰/波谷突出度
        
        logger.info("动作识别引擎初始化完成")
    
    def detect_cycle(self, keypoints: Dict) -> Dict:
        """检测划桨周期和动作阶段
        
        Args:
            keypoints: 关键点字典
            
        Returns:
            包含动作阶段和置信度的字典
        """
        try:
            # 提取关键部位坐标
            wrist_y = self._get_keypoint_y(keypoints, "right_wrist")
            elbow_y = self._get_keypoint_y(keypoints, "right_elbow")
            shoulder_y = self._get_keypoint_y(keypoints, "right_shoulder")
            
            if None in [wrist_y, elbow_y, shoulder_y]:
                return {"action": "transition", "confidence": 0.5}
            
            # 更新历史数据
            self.wrist_history.append(wrist_y)
            self.elbow_history.append(elbow_y)
            self.shoulder_history.append(shoulder_y)
            
            # 检查历史数据长度
            if len(self.wrist_history) < self.min_cycle_length:
                return {"action": "transition", "confidence": 0.7}
            
            # 检测波峰波谷
            wrist_array = np.array(self.wrist_history)
            peaks, _ = find_peaks(wrist_array, distance=self.min_cycle_length, prominence=self.min_prominence)
            valleys, _ = find_peaks(-wrist_array, distance=self.min_cycle_length, prominence=self.min_prominence)
            
            # 识别动作阶段
            if self._is_entry_phase(peaks, valleys, wrist_array):
                return {"action": "entry", "confidence": 0.95}
            elif self._is_pull_phase(peaks, valleys, wrist_array):
                return {"action": "pull", "confidence": 0.92}
            elif self._is_exit_phase(peaks, valleys, wrist_array):
                return {"action": "exit", "confidence": 0.94}
            
            return {"action": "transition", "confidence": 0.8}
            
        except Exception as e:
            logger.error(f"检测动作时出错: {str(e)}")
            return {"action": "transition", "confidence": 0.5}
    
    def _get_keypoint_y(self, keypoints: Dict, name: str) -> Optional[float]:
        """获取关键点的y坐标
        
        Args:
            keypoints: 关键点字典
            name: 关键点名称
            
        Returns:
            y坐标值
        """
        if name in keypoints:
            return keypoints[name][1]
        return None
    
    def _is_entry_phase(self, peaks: List[int], valleys: List[int], wrist_array: np.ndarray) -> bool:
        """判断是否为入浆阶段
        
        入浆阶段：手腕从高处向低处移动
        """
        if not peaks or not valleys:
            return False
        
        # 取最近的波峰和波谷
        latest_peak = peaks[-1] if peaks else -1
        latest_valley = valleys[-1] if valleys else -1
        
        # 检查最近的点是否是波峰，且后面有下降趋势
        if latest_peak > latest_valley and len(wrist_array) > latest_peak + 5:
            # 检查波峰后是否有明显下降
            peak_value = wrist_array[latest_peak]
            current_value = wrist_array[-1]
            
            return peak_value - current_value > self.entry_threshold
        
        return False
    
    def _is_pull_phase(self, peaks: List[int], valleys: List[int], wrist_array: np.ndarray) -> bool:
        """判断是否为划水阶段
        
        划水阶段：手腕在最低点附近，开始向上移动
        """
        if not valleys:
            return False
        
        # 取最近的波谷
        latest_valley = valleys[-1]
        
        # 检查最近的点是否是波谷，且后面有上升趋势
        if len(wrist_array) > latest_valley + 5:
            # 检查波谷后是否有明显上升
            valley_value = wrist_array[latest_valley]
            current_value = wrist_array[-1]
            
            return current_value - valley_value > self.pull_threshold
        
        return False
    
    def _is_exit_phase(self, peaks: List[int], valleys: List[int], wrist_array: np.ndarray) -> bool:
        """判断是否为出浆阶段
        
        出浆阶段：手腕继续向上移动，接近完成一个周期
        """
        if not peaks or not valleys:
            return False
        
        # 取最近的波峰和波谷
        latest_peak = peaks[-1] if peaks else -1
        latest_valley = valleys[-1] if valleys else -1
        
        # 检查是否已经过了波谷，且正在向波峰移动
        if latest_valley > latest_peak and len(wrist_array) > latest_valley + 10:
            # 计算当前位置与波谷的差值
            valley_value = wrist_array[latest_valley]
            current_value = wrist_array[-1]
            
            # 检查是否已经上升了一定程度
            rise_distance = current_value - valley_value
            
            # 出浆阶段是上升过程的后半部分
            return rise_distance > self.exit_threshold and rise_distance < self.pull_threshold
        
        return False
    
    def reset(self):
        """重置状态"""
        self.wrist_history.clear()
        self.elbow_history.clear()
        self.shoulder_history.clear()
        self.state = "idle"
        self.cycle_count = 0
        logger.info("动作识别引擎已重置")
