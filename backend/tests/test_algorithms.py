import pytest
import cv2
import numpy as np
from app.algorithms.pose_extractor import PoseExtractor
from app.algorithms.action_recognizer import ActionRecognizer
from app.algorithms.metrics_calculator import MetricsCalculator

@pytest.fixture

def pose_extractor():
    """姿态提取器测试夹具"""
    return PoseExtractor()

@pytest.fixture

def action_recognizer():
    """动作识别器测试夹具"""
    return ActionRecognizer()

@pytest.fixture

def metrics_calculator():
    """指标计算器测试夹具"""
    return MetricsCalculator()

@pytest.fixture

def test_frame():
    """测试视频帧"""
    # 创建一个黑色背景的测试帧
    frame = np.zeros((480, 640, 3), dtype=np.uint8)
    return frame

def test_pose_extractor_init(pose_extractor):
    """测试姿态提取器初始化"""
    assert pose_extractor is not None

def test_pose_extractor_process_frame(pose_extractor, test_frame):
    """测试姿态提取器处理帧"""
    result = pose_extractor.process_frame(test_frame)
    # 对于空白帧，应该返回None
    assert result is None

def test_action_recognizer_init(action_recognizer):
    """测试动作识别器初始化"""
    assert action_recognizer is not None

def test_action_recognizer_detect_cycle(action_recognizer):
    """测试动作识别器检测周期"""
    # 测试空关键点
    result = action_recognizer.detect_cycle({})
    assert result["action"] == "transition"
    assert result["confidence"] == 0.5
    
    # 测试完整关键点
    keypoints = {
        "right_wrist": [0.5, 0.5, 0.0],
        "right_elbow": [0.5, 0.4, 0.0],
        "right_shoulder": [0.5, 0.3, 0.0]
    }
    result = action_recognizer.detect_cycle(keypoints)
    assert "action" in result
    assert "confidence" in result

def test_metrics_calculator_init(metrics_calculator):
    """测试指标计算器初始化"""
    assert metrics_calculator is not None

def test_metrics_calculator_calculate_arm_angle(metrics_calculator):
    """测试计算手臂角度"""
    # 测试完整关键点
    keypoints = {
        "right_shoulder": [0.0, 0.0, 0.0],
        "right_elbow": [1.0, 0.0, 0.0],
        "right_wrist": [1.0, 1.0, 0.0]
    }
    angle = metrics_calculator.calculate_arm_angle(keypoints)
    assert angle is not None
    assert isinstance(angle, float)
    # 直角应该约为90度
    assert abs(angle - 90.0) < 1.0

def test_metrics_calculator_calculate_torso_tilt(metrics_calculator):
    """测试计算躯干倾斜度"""
    # 测试完整关键点
    keypoints = {
        "right_shoulder": [0.0, 0.0, 0.0],
        "right_hip": [0.0, 1.0, 0.0]
    }
    tilt = metrics_calculator.calculate_torso_tilt(keypoints)
    assert tilt is not None
    assert isinstance(tilt, float)

def test_metrics_calculator_calculate_stroke_length(metrics_calculator):
    """测试计算划水长度"""
    # 测试完整关键点
    keypoints = {
        "right_shoulder": [0.0, 0.0, 0.0],
        "right_wrist": [1.0, 1.0, 0.0]
    }
    length = metrics_calculator.calculate_stroke_length(keypoints)
    assert length is not None
    assert isinstance(length, float)
    # 对角线长度应该约为√2
    assert abs(length - np.sqrt(2)) < 0.1

def test_metrics_calculator_compare_with_standard(metrics_calculator):
    """测试与标准动作对比"""
    # 测试指标对比
    user_metrics = {
        "arm_angle": 110.0,
        "torso_tilt": 12.0,
        "stroke_length": 0.9
    }
    differences = metrics_calculator.compare_with_standard(user_metrics)
    assert differences is not None
    assert isinstance(differences, dict)
    assert "arm_angle" in differences
    assert "torso_tilt" in differences
    assert "stroke_length" in differences
