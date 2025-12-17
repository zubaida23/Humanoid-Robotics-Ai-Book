# Jetson Deployment Examples for Humanoid Robots

## Overview

This example demonstrates deployment of AI models to NVIDIA Jetson platforms for humanoid robots. Jetson devices provide powerful edge computing capabilities for running perception, navigation, and control algorithms directly on the robot.

## Complete Jetson Deployment Setup

### 1. Jetson Container Configuration

```dockerfile
# Dockerfile for Jetson deployment
FROM nvcr.io/nvidia/l4t-ml:r35.2.1-py3

# Set environment variables
ENV DEBIAN_FRONTEND=noninteractive
ENV NVIDIA_VISIBLE_DEVICES=all
ENV NVIDIA_DRIVER_CAPABILITIES=compute,utility
ENV TORCH_CUDA_ARCH_LIST="7.2 8.7 8.6+PTX"

# Install system dependencies
RUN apt-get update && apt-get install -y \
    python3-pip \
    python3-dev \
    build-essential \
    cmake \
    git \
    curl \
    vim \
    htop \
    iotop \
    sysstat \
    libopenblas-dev \
    libeigen3-dev \
    libomp-dev \
    ffmpeg \
    libavcodec-dev \
    libavformat-dev \
    libavutil-dev \
    libswscale-dev \
    libavresample-dev \
    libgstreamer1.0-dev \
    libgstreamer-plugins-base1.0-dev \
    gstreamer1.0-plugins-good \
    gstreamer1.0-plugins-bad \
    gstreamer1.0-plugins-ugly \
    gstreamer1.0-libav \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
RUN pip3 install --upgrade pip
RUN pip3 install \
    torch==1.13.1+cu117 \
    torchvision==0.14.1+cu117 \
    torchaudio==0.13.1 \
    --extra-index-url https://download.pytorch.org/whl/cu117

# Install NVIDIA-specific packages
RUN pip3 install \
    nvidia-tensorrt \
    pycuda \
    onnx \
    onnxruntime-gpu \
    && pip3 cache purge

# Install ROS 2 dependencies
RUN pip3 install \
    rclpy \
    rosidl_generator_py \
    opencv-python-headless \
    numpy==1.21.6 \
    scipy \
    scikit-learn \
    matplotlib \
    pandas \
    && pip3 cache purge

# Install Isaac ROS dependencies
RUN pip3 install \
    isaac_ros_common \
    isaac_ros_perceptor \
    && pip3 cache purge

# Create workspace directory
WORKDIR /workspace

# Copy application code
COPY . /workspace/humanoid_robot/

# Set up ROS 2 workspace
RUN cd /workspace/humanoid_robot && \
    source /opt/ros/humble/setup.bash && \
    colcon build --packages-select humanoid_vslam humanoid_nav2 humanoid_perception

# Set up environment
ENV PYTHONPATH=/workspace/humanoid_robot:$PYTHONPATH
ENV LD_LIBRARY_PATH=/usr/local/cuda/lib64:$LD_LIBRARY_PATH

# Expose ports for monitoring
EXPOSE 8080 9090

CMD ["bash"]
```

### 2. Jetson Orin Deployment Script

```bash
#!/bin/bash
# deploy_jetson_orin.sh - Deployment script for Jetson Orin

set -e  # Exit on any error

echo "Starting Jetson Orin deployment for humanoid robot..."

# Check if running on Jetson
if [ ! -f /etc/nv_tegra_release ]; then
    echo "ERROR: This script must be run on a Jetson device"
    exit 1
fi

# Get Jetson model
JETSON_MODEL=$(cat /proc/device-tree/model | tr -d '\0')
echo "Detected Jetson model: $JETSON_MODEL"

# Check if it's Orin
if [[ $JETSON_MODEL != *"Orin"* ]]; then
    echo "WARNING: This script is optimized for Jetson Orin, but detected: $JETSON_MODEL"
fi

# System optimization for humanoid robot
echo "Optimizing system for humanoid robot applications..."

# Set power mode to MAXN for maximum performance
sudo nvpmodel -m 0

# Set jetson_clocks for stable performance
sudo jetson_clocks

# Check memory
MEM_TOTAL=$(free -g | awk '/^Mem:/{print $2}')
echo "Total memory: ${MEM_TOTAL}GB"

if [ $MEM_TOTAL -lt 16 ]; then
    echo "WARNING: Less than 16GB RAM detected. Humanoid applications may be memory-constrained."
fi

# Install required packages
echo "Installing required packages..."

# Update package lists
sudo apt update

# Install ROS 2 Humble dependencies
sudo apt install -y \
    python3-rosdep \
    python3-rosinstall \
    python3-rosinstall-generator \
    python3-wstool \
    build-essential \
    cmake \
    git \
    python3-colcon-common-extensions \
    python3-vcstool \
    wget \
    curl \
    gnupg2 \
    lsb-release \
    && sudo apt clean

# Install additional dependencies for humanoid applications
sudo apt install -y \
    libgstreamer1.0-dev \
    gstreamer1.0-plugins-good \
    gstreamer1.0-plugins-bad \
    gstreamer1.0-plugins-ugly \
    libgstrtspserver-1.0-dev \
    libgstrtspserver-1.0-0 \
    && sudo apt clean

# Install Python packages
pip3 install --upgrade pip
pip3 install \
    torch==1.13.1+cu117 \
    torchvision==0.14.1+cu117 \
    torchaudio==0.13.1 \
    --extra-index-url https://download.pytorch.org/whl/cu117 \
    --extra-index-url https://pypi.ngc.nvidia.com

pip3 install \
    nvidia-tensorrt==8.5.3.1 \
    pycuda \
    onnx \
    onnxruntime-gpu \
    opencv-python \
    numpy==1.21.6 \
    scipy \
    scikit-learn \
    matplotlib \
    pandas \
    rclpy \
    && pip3 cache purge

# Setup ROS 2 workspace
echo "Setting up ROS 2 workspace..."
mkdir -p ~/humanoid_ws/src
cd ~/humanoid_ws

# Source ROS 2
source /opt/ros/humble/setup.bash

# Create humanoid robot packages
cd ~/humanoid_ws/src
git clone https://github.com/NVIDIA-ISAAC-ROS/isaac_ros_common.git
git clone https://github.com/NVIDIA-ISAAC-ROS/isaac_ros_perceptor.git
git clone https://github.com/NVIDIA-ISAAC-ROS/isaac_ros_benchmark.git

# Build workspace
cd ~/humanoid_ws
colcon build --packages-select isaac_ros_common isaac_ros_perceptor --cmake-args -DCMAKE_BUILD_TYPE=Release

# Source workspace
source ~/humanoid_ws/install/setup.bash

# Setup performance monitoring
echo "Setting up performance monitoring..."
cat > ~/jetson_performance_monitor.py << 'EOF'
#!/usr/bin/env python3

import time
import subprocess
import json
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class JetsonPerformanceMonitor(Node):
    """
    Monitor Jetson performance for humanoid robot applications
    """
    def __init__(self):
        super().__init__('jetson_performance_monitor')

        self.perf_pub = self.create_publisher(String, 'jetson_performance', 10)
        self.timer = self.create_timer(1.0, self.monitor_performance)

        self.get_logger().info('Jetson Performance Monitor started')

    def get_jetson_stats(self):
        """
        Get Jetson-specific performance statistics
        """
        stats = {}

        try:
            # Get CPU usage
            cpu_result = subprocess.run(['top', '-bn1'], capture_output=True, text=True)
            for line in cpu_result.stdout.split('\n'):
                if 'Cpu(s)' in line:
                    cpu_line = line
                    break

            # Parse CPU usage (simplified)
            cpu_parts = cpu_line.split()
            if len(cpu_parts) > 1:
                cpu_usage = 100.0 - float(cpu_parts[7].replace('%id,', ''))
                stats['cpu_usage'] = cpu_usage

            # Get memory usage
            mem_result = subprocess.run(['free'], capture_output=True, text=True)
            mem_lines = mem_result.stdout.split('\n')
            if len(mem_lines) > 1:
                mem_parts = mem_lines[1].split()
                total_mem = int(mem_parts[1])
                used_mem = int(mem_parts[2])
                stats['memory_usage_percent'] = (used_mem / total_mem) * 100
                stats['memory_used_gb'] = used_mem / (1024**2)
                stats['memory_total_gb'] = total_mem / (1024**2)

            # Get GPU usage
            gpu_result = subprocess.run(['nvidia-smi', '--query-gpu=utilization.gpu,memory.used,memory.total', '--format=csv,noheader,nounits'], capture_output=True, text=True)
            if gpu_result.returncode == 0:
                gpu_data = gpu_result.stdout.strip().split(', ')
                stats['gpu_utilization'] = float(gpu_data[0])
                stats['gpu_memory_used_mb'] = float(gpu_data[1])
                stats['gpu_memory_total_mb'] = float(gpu_data[2])
                stats['gpu_memory_usage_percent'] = (stats['gpu_memory_used_mb'] / stats['gpu_memory_total_mb']) * 100

            # Get temperature
            temp_result = subprocess.run(['cat', '/sys/devices/virtual/thermal/thermal_zone0/temp'], capture_output=True, text=True)
            if temp_result.returncode == 0:
                temp = float(temp_result.stdout.strip()) / 1000.0
                stats['temperature_celsius'] = temp

            # Get power consumption (if available)
            try:
                power_result = subprocess.run(['cat', '/sys/devices/3160000.i2c/i2c-0/0-0040/iio:device0/in_power0_input'], capture_output=True, text=True)
                if power_result.returncode == 0:
                    power = float(power_result.stdout.strip()) / 1000.0  # Convert to watts
                    stats['power_watts'] = power
            except:
                stats['power_watts'] = 0.0  # Power reading not available

        except Exception as e:
            self.get_logger().error(f'Error getting Jetson stats: {e}')

        return stats

    def monitor_performance(self):
        """
        Monitor and publish performance statistics
        """
        stats = self.get_jetson_stats()
        stats['timestamp'] = self.get_clock().now().to_msg().sec

        # Check for performance issues
        alerts = []
        if stats.get('cpu_usage', 0) > 90:
            alerts.append('High CPU usage detected')
        if stats.get('gpu_utilization', 0) > 95:
            alerts.append('High GPU utilization detected')
        if stats.get('temperature_celsius', 0) > 80:
            alerts.append('High temperature detected')
        if stats.get('memory_usage_percent', 0) > 90:
            alerts.append('High memory usage detected')

        stats['alerts'] = alerts

        # Publish statistics
        msg = String()
        msg.data = json.dumps(stats, indent=2)
        self.perf_pub.publish(msg)

        # Log performance if there are alerts
        if alerts:
            for alert in alerts:
                self.get_logger().warn(f'Performance Alert: {alert}')

def main(args=None):
    rclpy.init(args=args)
    monitor = JetsonPerformanceMonitor()

    try:
        rclpy.spin(monitor)
    except KeyboardInterrupt:
        monitor.get_logger().info('Shutting down performance monitor...')
    finally:
        monitor.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
EOF

chmod +x ~/jetson_performance_monitor.py

# Setup systemd service for performance monitoring
cat > /etc/systemd/system/humanoid-jetson-monitor.service << 'EOF'
[Unit]
Description=Humanoid Jetson Performance Monitor
After=network.target

[Service]
Type=simple
User=nvidia
ExecStart=/usr/bin/python3 /home/nvidia/jetson_performance_monitor.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

# Enable and start the service
sudo systemctl daemon-reload
sudo systemctl enable humanoid-jetson-monitor.service
sudo systemctl start humanoid-jetson-monitor.service

echo "Jetson Orin deployment completed successfully!"
echo "Performance monitoring service is running."
echo "You can check the status with: systemctl status humanoid-jetson-monitor.service"
```

### 3. Optimized Model Deployment with TensorRT

```python
# jetson_model_deployer.py - Optimized model deployment for Jetson
import torch
import torch_tensorrt
import tensorrt as trt
import numpy as np
import cv2
import os
import time
from typing import List, Tuple, Optional

class JetsonModelDeployer:
    """
    Optimized model deployment for NVIDIA Jetson platforms
    """
    def __init__(self, model_path: str, precision: str = "fp16"):
        self.model_path = model_path
        self.precision = precision
        self.device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
        self.model = None
        self.trt_model = None

        # Jetson-specific optimizations
        self.max_batch_size = 1  # For real-time humanoid applications
        self.workspace_size = 1 << 30  # 1GB workspace
        self.min_shapes = None
        self.opt_shapes = None
        self.max_shapes = None

        print(f"Initialized JetsonModelDeployer on device: {self.device}")

    def load_model(self, model_class, weights_path: str = None):
        """
        Load PyTorch model and prepare for TensorRT optimization
        """
        # Load model architecture
        self.model = model_class()

        # Load weights if provided
        if weights_path and os.path.exists(weights_path):
            checkpoint = torch.load(weights_path, map_location=self.device)
            if 'state_dict' in checkpoint:
                self.model.load_state_dict(checkpoint['state_dict'])
            else:
                self.model.load_state_dict(checkpoint)

        self.model.eval()
        self.model.to(self.device)

        print(f"Model loaded successfully: {type(self.model).__name__}")
        return self.model

    def optimize_with_tensorrt(self, input_shapes: List[Tuple]):
        """
        Optimize model with TensorRT for Jetson deployment
        """
        if not torch.cuda.is_available():
            print("CUDA not available, skipping TensorRT optimization")
            return self.model

        # Set optimization shapes based on input
        self.min_shapes = input_shapes[0] if len(input_shapes) > 0 else [(1, 3, 224, 224)]
        self.opt_shapes = input_shapes[1] if len(input_shapes) > 1 else self.min_shapes
        self.max_shapes = input_shapes[2] if len(input_shapes) > 2 else self.opt_shapes

        # Prepare example inputs for tracing
        example_inputs = []
        for shape in self.opt_shapes:
            example_inputs.append(torch.randn(shape).to(self.device))

        # Convert to tuple if single input
        if len(example_inputs) == 1:
            example_inputs = example_inputs[0]

        try:
            # Compile model with TensorRT
            self.trt_model = torch_tensorrt.compile(
                self.model,
                inputs=[torch_tensorrt.Input(
                    min_shape=self.min_shapes[0] if isinstance(self.min_shapes[0], (list, tuple)) else self.min_shapes,
                    opt_shape=self.opt_shapes[0] if isinstance(self.opt_shapes[0], (list, tuple)) else self.opt_shapes,
                    max_shape=self.max_shapes[0] if isinstance(self.max_shapes[0], (list, tuple)) else self.max_shapes
                )],
                enabled_precisions={torch.half} if self.precision == "fp16" else {torch.float},
                workspace_size=self.workspace_size,
                max_batch_size=self.max_batch_size,
                device=self.device
            )

            print("Model successfully optimized with TensorRT")
            return self.trt_model

        except Exception as e:
            print(f"TensorRT optimization failed: {e}")
            print("Falling back to original model")
            return self.model

    def benchmark_model(self, input_tensor: torch.Tensor, num_runs: int = 100):
        """
        Benchmark model performance on Jetson
        """
        model_to_test = self.trt_model if self.trt_model is not None else self.model

        # Warm up
        for _ in range(10):
            with torch.no_grad():
                _ = model_to_test(input_tensor)

        # Benchmark
        start_time = time.time()
        for _ in range(num_runs):
            with torch.no_grad():
                with torch.cuda.device(self.device):
                    _ = model_to_test(input_tensor)

        end_time = time.time()

        avg_time = (end_time - start_time) / num_runs
        fps = 1.0 / avg_time

        print(f"Model benchmark results:")
        print(f"  Average inference time: {avg_time*1000:.2f} ms")
        print(f"  Frames per second: {fps:.2f} FPS")
        print(f"  Total time for {num_runs} runs: {end_time - start_time:.2f} s")

        return avg_time, fps

    def save_tensorrt_engine(self, engine_path: str):
        """
        Save TensorRT engine for persistent deployment
        """
        if self.trt_model is not None:
            # Save the optimized model
            torch.jit.save(self.trt_model, engine_path)
            print(f"TensorRT engine saved to: {engine_path}")
        else:
            print("No TensorRT model to save")

    def load_tensorrt_engine(self, engine_path: str):
        """
        Load pre-optimized TensorRT engine
        """
        if os.path.exists(engine_path):
            self.trt_model = torch.jit.load(engine_path, map_location=self.device)
            print(f"TensorRT engine loaded from: {engine_path}")
            return self.trt_model
        else:
            print(f"TensorRT engine not found: {engine_path}")
            return None

class HumanoidPerceptionModel(torch.nn.Module):
    """
    Example perception model optimized for humanoid robots
    """
    def __init__(self):
        super().__init__()
        # Example: Lightweight CNN for humanoid perception
        self.backbone = torch.nn.Sequential(
            torch.nn.Conv2d(3, 32, 3, stride=2, padding=1),
            torch.nn.ReLU(),
            torch.nn.Conv2d(32, 64, 3, stride=2, padding=1),
            torch.nn.ReLU(),
            torch.nn.Conv2d(64, 128, 3, stride=2, padding=1),
            torch.nn.ReLU(),
            torch.nn.AdaptiveAvgPool2d((1, 1))
        )

        self.classifier = torch.nn.Sequential(
            torch.nn.Flatten(),
            torch.nn.Linear(128, 64),
            torch.nn.ReLU(),
            torch.nn.Linear(64, 10)  # 10 classes for example
        )

    def forward(self, x):
        x = self.backbone(x)
        x = self.classifier(x)
        return x

def deploy_humanoid_perception_model():
    """
    Deploy optimized perception model for humanoid robot
    """
    print("Deploying optimized perception model for humanoid robot...")

    # Initialize deployer
    deployer = JetsonModelDeployer("humanoid_perception")

    # Load model
    model = deployer.load_model(HumanoidPerceptionModel)

    # Define input shapes for optimization
    input_shapes = [
        (1, 3, 224, 224),  # min
        (1, 3, 480, 640),  # opt - common camera resolution
        (1, 3, 720, 1280)  # max
    ]

    # Optimize with TensorRT
    optimized_model = deployer.optimize_with_tensorrt(input_shapes)

    # Create test input
    test_input = torch.randn(1, 3, 480, 640).cuda()

    # Benchmark the model
    avg_time, fps = deployer.benchmark_model(test_input, num_runs=50)

    # Save the optimized engine
    deployer.save_tensorrt_engine("/tmp/humanoid_perception_trt.ts")

    print(f"Model deployment completed!")
    print(f"Performance: {fps:.2f} FPS at 480x640 resolution")

    return optimized_model

def main():
    """
    Main deployment function
    """
    try:
        # Deploy the perception model
        model = deploy_humanoid_perception_model()

        print("\nJetson deployment completed successfully!")
        print("The optimized model is ready for humanoid robot applications.")

    except Exception as e:
        print(f"Deployment failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
```

### 4. Real-time Perception Pipeline for Jetson

```python
#!/usr/bin/env python3
# jetson_perception_pipeline.py - Real-time perception pipeline optimized for Jetson

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo
from std_msgs.msg import String, Float32
from cv_bridge import CvBridge
import cv2
import numpy as np
import torch
import time
from collections import deque

class JetsonPerceptionPipeline(Node):
    """
    Real-time perception pipeline optimized for Jetson platforms
    """
    def __init__(self):
        super().__init__('jetson_perception_pipeline')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # Publishers for perception results
        self.detection_pub = self.create_publisher(String, 'jetson/detections', 10)
        self.fps_pub = self.create_publisher(Float32, 'jetson/fps', 10)
        self.latency_pub = self.create_publisher(Float32, 'jetson/latency', 10)

        # Subscriber for camera input
        self.image_sub = self.create_subscription(
            Image,
            'camera/image_raw',
            self.image_callback,
            10
        )

        # Jetson-specific optimizations
        self.device = torch.device('cuda:0' if torch.cuda.is_available() else 'cpu')
        self.model = None
        self.input_size = (416, 416)  # Optimized input size for Jetson
        self.conf_threshold = 0.5
        self.nms_threshold = 0.4

        # Performance tracking
        self.frame_times = deque(maxlen=30)  # Last 30 frames for FPS calculation
        self.last_process_time = time.time()

        # Initialize optimized model
        self.initialize_model()

        # Timer for performance publishing
        self.perf_timer = self.create_timer(1.0, self.publish_performance)

        self.get_logger().info(f'Jetson Perception Pipeline initialized on {self.device}')

    def initialize_model(self):
        """
        Initialize optimized model for Jetson
        """
        try:
            # Load a pre-trained model (example with YOLOv5)
            # In practice, you would load your TensorRT optimized model
            self.model = torch.hub.load(
                'ultralytics/yolov5',
                'yolov5s',
                pretrained=True
            )

            # Move to GPU and set to evaluation mode
            self.model.to(self.device)
            self.model.eval()

            # For TensorRT optimization, you would do:
            # self.model = torch_tensorrt.compile(
            #     self.model,
            #     inputs=[torch_tensorrt.Input(
            #         min_shape=[1, 3, 320, 320],
            #         opt_shape=[1, 3, 416, 416],
            #         max_shape=[1, 3, 640, 640]
            #     )],
            #     enabled_precisions={torch.half},
            #     workspace_size=1<<30
            # )

            self.get_logger().info('Model loaded successfully')

        except Exception as e:
            self.get_logger().error(f'Failed to initialize model: {e}')
            # Fallback to CPU if GPU not available
            if str(self.device) == 'cuda:0':
                self.device = torch.device('cpu')
                self.get_logger().info(f'Falling back to CPU: {self.device}')

    def image_callback(self, msg):
        """
        Process incoming camera images
        """
        start_time = time.time()

        try:
            # Convert ROS Image to OpenCV
            cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

            # Preprocess image
            input_tensor = self.preprocess_image(cv_image)

            # Run inference
            with torch.no_grad():
                results = self.model(input_tensor)

            # Post-process results
            detections = self.postprocess_results(results, cv_image.shape)

            # Publish detections
            detections_msg = String()
            detections_msg.data = str(detections)
            self.detection_pub.publish(detections_msg)

            # Track performance
            process_time = time.time() - start_time
            self.frame_times.append(process_time)

        except Exception as e:
            self.get_logger().error(f'Error processing image: {e}')

    def preprocess_image(self, image):
        """
        Preprocess image for model input
        """
        # Resize image to model input size
        h, w = self.input_size
        image_resized = cv2.resize(image, (w, h))

        # Convert BGR to RGB
        image_rgb = cv2.cvtColor(image_resized, cv2.COLOR_BGR2RGB)

        # Normalize to [0, 1]
        image_normalized = image_rgb.astype(np.float32) / 255.0

        # Transpose to (C, H, W)
        image_transposed = np.transpose(image_normalized, (2, 0, 1))

        # Add batch dimension
        image_batched = np.expand_dims(image_transposed, axis=0)

        # Convert to tensor and move to device
        input_tensor = torch.from_numpy(image_batched).to(self.device)

        # Add half precision if using TensorRT
        if self.device.type == 'cuda':
            input_tensor = input_tensor.half()

        return input_tensor

    def postprocess_results(self, results, original_shape):
        """
        Post-process model results
        """
        # Convert results to numpy for CPU processing
        if hasattr(results, 'xyxy'):
            # YOLOv5 results format
            detections = results.pandas().xyxy[0].to_dict(orient='records')
        else:
            # Generic tensor processing
            results_np = results.cpu().numpy()
            detections = self.extract_detections(results_np, original_shape)

        return detections

    def extract_detections(self, results, original_shape):
        """
        Extract detections from model output
        """
        # This is a simplified example - implement based on your model output format
        detections = []

        # Example: Process detection results
        # Format: [{'name': 'person', 'confidence': 0.85, 'bbox': [x1, y1, x2, y2]}]

        return detections

    def publish_performance(self):
        """
        Publish performance metrics
        """
        if len(self.frame_times) > 0:
            avg_time = sum(self.frame_times) / len(self.frame_times)
            fps = 1.0 / avg_time if avg_time > 0 else 0.0

            # Publish FPS
            fps_msg = Float32()
            fps_msg.data = float(fps)
            self.fps_pub.publish(fps_msg)

            # Publish average latency
            latency_msg = Float32()
            latency_msg.data = float(avg_time * 1000)  # Convert to ms
            self.latency_pub.publish(latency_msg)

            self.get_logger().info(f'Performance - FPS: {fps:.2f}, Latency: {avg_time*1000:.2f}ms')

def main(args=None):
    """
    Main function for Jetson perception pipeline
    """
    rclpy.init(args=args)
    perception_pipeline = JetsonPerceptionPipeline()

    try:
        rclpy.spin(perception_pipeline)
    except KeyboardInterrupt:
        perception_pipeline.get_logger().info('Shutting down Jetson perception pipeline...')
    finally:
        perception_pipeline.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### 5. Deployment Configuration Files

```yaml
# jetson_deployment_config.yaml
deployment:
  platform: "jetson_orin"
  model_precision: "fp16"
  max_batch_size: 1
  workspace_size: "1GB"
  input_resolution: [640, 480]

performance:
  target_fps: 30
  max_latency_ms: 50
  memory_limit_mb: 4096

monitoring:
  enable_gpu_monitoring: true
  enable_temperature_monitoring: true
  enable_power_monitoring: true
  publish_performance_metrics: true
  performance_publish_rate: 1.0  # Hz

models:
  perception:
    model_path: "/models/perception_trt.ts"
    input_shape: [1, 3, 480, 640]
    confidence_threshold: 0.5
    nms_threshold: 0.4

  navigation:
    model_path: "/models/navigation_trt.ts"
    input_shape: [1, 3, 224, 224]
    update_rate: 10.0  # Hz

  control:
    model_path: "/models/control_trt.ts"
    input_shape: [1, 10, 6]  # 10 timesteps of 6-dof poses
    prediction_horizon: 50  # steps
```

This comprehensive example provides complete deployment solutions for NVIDIA Jetson platforms in humanoid robot applications, including containerization, optimization, real-time processing, and performance monitoring.