# Tutorial: Isaac ROS Perception Pipeline Implementation for Humanoid Robots

## Overview

This tutorial guides you through implementing a complete Isaac ROS perception pipeline for humanoid robots. You'll learn to integrate NVIDIA's hardware-accelerated perception packages with ROS 2, creating an efficient system for object detection, segmentation, pose estimation, and sensor fusion that leverages GPU acceleration for real-time performance.

## Prerequisites

Before starting this tutorial, ensure you have:
- Completed the Isaac Sim installation and setup tutorial
- NVIDIA GPU with CUDA support (RTX 3080 or equivalent recommended)
- ROS 2 Humble Hawksbill installed and configured
- Isaac ROS packages installed
- Basic familiarity with ROS 2 concepts and launch files
- Understanding of computer vision and perception concepts

## Learning Objectives

By the end of this tutorial, you will be able to:
- Set up and configure Isaac ROS perception packages
- Create modular perception pipeline components
- Integrate GPU-accelerated perception nodes
- Implement sensor fusion for multi-modal perception
- Optimize pipeline performance for real-time operation
- Validate perception pipeline outputs
- Deploy the pipeline on humanoid robot platforms

## Setting Up Isaac ROS Environment

### 1. Install and Verify Isaac ROS Packages

First, let's verify that Isaac ROS packages are properly installed:

```bash
# Check if Isaac ROS packages are available
ros2 pkg list | grep isaac_ros

# You should see packages like:
# - isaac_ros_apriltag
# - isaac_ros_dnn_image_encoder
# - isaac_ros_image_pipeline
# - isaac_ros_pointcloud_utils
# - isaac_ros_visual_slam
# - isaac_ros_segmentation
```

### 2. Create Workspace and Package Structure

```bash
# Create a workspace for Isaac ROS perception
mkdir -p ~/isaac_ros_ws/src
cd ~/isaac_ros_ws/src

# Create the perception pipeline package
ros2 pkg create --build-type ament_python isaac_ros_perception_pipeline
cd isaac_ros_perception_pipeline
```

### 3. Create the Perception Pipeline Node

```python
# isaac_ros_perception_pipeline/isaac_ros_perception_pipeline/perception_pipeline.py
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo
from geometry_msgs.msg import PoseStamped
from std_msgs.msg import Header
from cv_bridge import CvBridge
import cv2
import numpy as np
import torch

class IsaacPerceptionPipeline(Node):
    """
    Isaac ROS Perception Pipeline for Humanoid Robots
    Integrates multiple perception modules with GPU acceleration
    """
    def __init__(self):
        super().__init__('isaac_perception_pipeline')

        # Initialize CV Bridge for image conversion
        self.cv_bridge = CvBridge()

        # Setup ROS 2 interfaces
        self.setup_subscribers()
        self.setup_publishers()

        # Initialize perception modules
        self.initialize_perception_modules()

        # Pipeline configuration
        self.pipeline_config = self.load_pipeline_config()

        # Performance monitoring
        self.frame_count = 0
        self.start_time = self.get_clock().now()

        self.get_logger().info('Isaac Perception Pipeline initialized')

    def setup_subscribers(self):
        """Setup ROS 2 subscribers for sensor data."""
        # RGB camera subscription
        self.rgb_sub = self.create_subscription(
            Image,
            '/camera/rgb/image_raw',
            self.rgb_callback,
            10
        )

        # Depth camera subscription
        self.depth_sub = self.create_subscription(
            Image,
            '/camera/depth/image_raw',
            self.depth_callback,
            10
        )

        # Camera info subscription
        self.camera_info_sub = self.create_subscription(
            CameraInfo,
            '/camera/rgb/camera_info',
            self.camera_info_callback,
            10
        )

        # LiDAR subscription (if available)
        self.lidar_sub = self.create_subscription(
            PointCloud2,
            '/velodyne_points',
            self.lidar_callback,
            10
        )

    def setup_publishers(self):
        """Setup ROS 2 publishers for perception outputs."""
        # Object detection results
        self.detection_pub = self.create_publisher(
            Detection2DArray,
            '/perception/detections',
            10
        )

        # Semantic segmentation results
        self.segmentation_pub = self.create_publisher(
            Image,
            '/perception/segmentation',
            10
        )

        # Depth processed results
        self.depth_processed_pub = self.create_publisher(
            Image,
            '/perception/depth_processed',
            10
        )

        # Pose estimation results
        self.pose_pub = self.create_publisher(
            PoseArray,
            '/perception/poses',
            10
        )

        # Visualization results
        self.visualization_pub = self.create_publisher(
            Image,
            '/perception/visualization',
            10
        )

    def initialize_perception_modules(self):
        """Initialize individual perception modules."""
        # Object detection module
        self.object_detector = self.initialize_object_detection()

        # Semantic segmentation module
        self.segmentation_model = self.initialize_segmentation()

        # Depth processing module
        self.depth_processor = self.initialize_depth_processing()

        # Pose estimation module
        self.pose_estimator = self.initialize_pose_estimation()

        # Sensor fusion module
        self.fusion_engine = self.initialize_sensor_fusion()

    def initialize_object_detection(self):
        """Initialize GPU-accelerated object detection."""
        # This would integrate with Isaac ROS DNN packages
        # For now, we'll create a placeholder
        class ObjectDetector:
            def __init__(self):
                self.model = None
                self.initialize_model()

            def initialize_model(self):
                # Load pre-trained model optimized for GPU
                # This would use TensorRT optimized models
                pass

            def detect(self, image):
                # Perform object detection
                # This would use Isaac ROS DNN encoder/decoder
                detections = []
                # Placeholder for actual detection results
                return detections

        return ObjectDetector()

    def initialize_segmentation(self):
        """Initialize GPU-accelerated semantic segmentation."""
        class SegmentationModel:
            def __init__(self):
                self.model = None
                self.initialize_model()

            def initialize_model(self):
                # Load segmentation model optimized for GPU
                pass

            def segment(self, image):
                # Perform semantic segmentation
                segmentation = np.zeros((image.shape[0], image.shape[1]), dtype=np.uint8)
                # Placeholder for actual segmentation
                return segmentation

        return SegmentationModel()

    def initialize_depth_processing(self):
        """Initialize depth processing pipeline."""
        class DepthProcessor:
            def __init__(self):
                pass

            def process(self, depth_image):
                # Process depth image for obstacle detection, surface analysis, etc.
                processed_depth = depth_image.copy()
                # Placeholder for actual processing
                return processed_depth

        return DepthProcessor()

    def initialize_pose_estimation(self):
        """Initialize 6D pose estimation."""
        class PoseEstimator:
            def __init__(self):
                pass

            def estimate_pose(self, image, object_type):
                # Estimate 6D pose of objects
                pose = Pose()
                # Placeholder for actual pose estimation
                return pose

        return PoseEstimator()

    def initialize_sensor_fusion(self):
        """Initialize sensor fusion engine."""
        class FusionEngine:
            def __init__(self):
                self.sensor_data_buffer = {}

            def integrate_data(self, sensor_type, data, timestamp):
                """Integrate data from different sensors."""
                if sensor_type not in self.sensor_data_buffer:
                    self.sensor_data_buffer[sensor_type] = []
                self.sensor_data_buffer[sensor_type].append({
                    'data': data,
                    'timestamp': timestamp,
                    'valid': True
                })

            def fuse_data(self):
                """Perform sensor fusion to create unified perception."""
                # Implement sensor fusion algorithm
                fused_result = {}
                # Placeholder for actual fusion
                return fused_result

        return FusionEngine()

    def load_pipeline_config(self):
        """Load pipeline configuration parameters."""
        config = {
            'object_detection': {
                'enabled': True,
                'confidence_threshold': 0.5,
                'nms_threshold': 0.4,
                'max_objects': 20
            },
            'segmentation': {
                'enabled': True,
                'classes_of_interest': ['person', 'chair', 'table', 'door']
            },
            'depth_processing': {
                'enabled': True,
                'min_depth': 0.1,
                'max_depth': 10.0
            },
            'pose_estimation': {
                'enabled': True,
                'refinement_iterations': 5
            },
            'fusion': {
                'enabled': True,
                'temporal_window': 0.1  # seconds
            }
        }
        return config

    def rgb_callback(self, msg):
        """Process incoming RGB camera data."""
        try:
            # Convert ROS image to OpenCV format
            cv_image = self.cv_bridge.imgmsg_to_cv2(msg, desired_encoding='passthrough')

            # Process the image through perception pipeline
            self.process_perception_pipeline(cv_image, msg.header)

        except Exception as e:
            self.get_logger().error(f'Error processing RGB image: {e}')

    def depth_callback(self, msg):
        """Process incoming depth camera data."""
        try:
            # Convert depth image
            depth_image = self.cv_bridge.imgmsg_to_cv2(msg, desired_encoding='passthrough')

            # Store for fusion
            self.fusion_engine.integrate_data('depth', depth_image, msg.header.stamp)

        except Exception as e:
            self.get_logger().error(f'Error processing depth image: {e}')

    def camera_info_callback(self, msg):
        """Process camera calibration information."""
        # Store camera parameters for projection operations
        self.camera_matrix = np.array(msg.k).reshape(3, 3)
        self.distortion_coeffs = np.array(msg.d)

    def lidar_callback(self, msg):
        """Process incoming LiDAR data."""
        try:
            # Convert PointCloud2 to usable format
            pointcloud = self.pointcloud2_to_array(msg)

            # Store for fusion
            self.fusion_engine.integrate_data('lidar', pointcloud, msg.header.stamp)

        except Exception as e:
            self.get_logger().error(f'Error processing LiDAR data: {e}')

    def pointcloud2_to_array(self, cloud_msg):
        """Convert PointCloud2 message to numpy array."""
        import sensor_msgs.point_cloud2 as pc2
        points = pc2.read_points(cloud_msg, field_names=("x", "y", "z"), skip_nans=True)
        return np.array(list(points))

    def process_perception_pipeline(self, rgb_image, header):
        """Main perception pipeline processing function."""
        start_time = self.get_clock().now()

        # Store RGB data for fusion
        self.fusion_engine.integrate_data('rgb', rgb_image, header.stamp)

        # 1. Object Detection
        detections = []
        if self.pipeline_config['object_detection']['enabled']:
            detections = self.object_detector.detect(rgb_image)
            self.publish_detections(detections, header)

        # 2. Semantic Segmentation
        segmentation = None
        if self.pipeline_config['segmentation']['enabled']:
            segmentation = self.segmentation_model.segment(rgb_image)
            self.publish_segmentation(segmentation, header)

        # 3. Depth Processing
        depth_processed = None
        if self.pipeline_config['depth_processing']['enabled']:
            # Get latest depth data
            depth_data = self.get_latest_depth_data()
            if depth_data is not None:
                depth_processed = self.depth_processor.process(depth_data)
                self.publish_depth_processed(depth_processed, header)

        # 4. Pose Estimation
        poses = []
        if self.pipeline_config['pose_estimation']['enabled']:
            for detection in detections:
                if detection.results[0].hypothesis.class_id in self.pipeline_config['segmentation']['classes_of_interest']:
                    pose = self.pose_estimator.estimate_pose(rgb_image, detection.results[0].hypothesis.class_id)
                    poses.append(pose)
            self.publish_poses(poses, header)

        # 5. Sensor Fusion
        fused_result = None
        if self.pipeline_config['fusion']['enabled']:
            fused_result = self.fusion_engine.fuse_data()
            self.publish_fused_result(fused_result, header)

        # 6. Visualization
        visualization = self.create_visualization(rgb_image, detections, segmentation, poses)
        self.publish_visualization(visualization, header)

        # Performance monitoring
        end_time = self.get_clock().now()
        processing_time = (end_time - start_time).nanoseconds / 1e6  # ms
        self.frame_count += 1

        if self.frame_count % 100 == 0:
            current_time = self.get_clock().now()
            elapsed = (current_time - self.start_time).nanoseconds / 1e9
            fps = self.frame_count / elapsed
            self.get_logger().info(f'Processing at {fps:.2f} FPS, {processing_time:.2f} ms/frame')

    def get_latest_depth_data(self):
        """Get the latest depth data from the fusion buffer."""
        depth_buffer = self.fusion_engine.sensor_data_buffer.get('depth', [])
        if depth_buffer:
            return depth_buffer[-1]['data']  # Return most recent
        return None

    def publish_detections(self, detections, header):
        """Publish object detection results."""
        detection_msg = Detection2DArray()
        detection_msg.header = header
        detection_msg.detections = detections
        self.detection_pub.publish(detection_msg)

    def publish_segmentation(self, segmentation, header):
        """Publish semantic segmentation results."""
        seg_msg = self.cv_bridge.cv2_to_imgmsg(segmentation, encoding="mono8")
        seg_msg.header = header
        self.segmentation_pub.publish(seg_msg)

    def publish_depth_processed(self, depth_processed, header):
        """Publish processed depth results."""
        depth_msg = self.cv_bridge.cv2_to_imgmsg(depth_processed, encoding="32FC1")
        depth_msg.header = header
        self.depth_processed_pub.publish(depth_msg)

    def publish_poses(self, poses, header):
        """Publish pose estimation results."""
        pose_msg = PoseArray()
        pose_msg.header = header
        pose_msg.poses = poses
        self.pose_pub.publish(pose_msg)

    def publish_visualization(self, visualization, header):
        """Publish visualization image."""
        vis_msg = self.cv_bridge.cv2_to_imgmsg(visualization, encoding="bgr8")
        vis_msg.header = header
        self.visualization_pub.publish(vis_msg)

    def publish_fused_result(self, fused_result, header):
        """Publish fused perception results."""
        # This would publish the fused result in an appropriate format
        pass

    def create_visualization(self, rgb_image, detections, segmentation, poses):
        """Create visualization overlay of perception results."""
        vis_image = rgb_image.copy()

        # Draw detections
        for detection in detections:
            bbox = detection.bbox
            cv2.rectangle(vis_image,
                         (int(bbox.center.x - bbox.size_x/2), int(bbox.center.y - bbox.size_y/2)),
                         (int(bbox.center.x + bbox.size_x/2), int(bbox.center.y + bbox.size_y/2)),
                         (0, 255, 0), 2)

            # Add label
            label = detection.results[0].hypothesis.class_id
            cv2.putText(vis_image, label,
                       (int(bbox.center.x - bbox.size_x/2), int(bbox.center.y - bbox.size_y/2 - 10)),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)

        # Overlay segmentation (with transparency)
        if segmentation is not None:
            vis_image = self.overlay_segmentation(vis_image, segmentation)

        # Draw poses
        for pose in poses:
            # Draw pose information on image
            pass

        return vis_image

    def overlay_segmentation(self, image, segmentation):
        """Overlay segmentation results on image."""
        # Create color map for segmentation classes
        color_map = self.create_segmentation_colormap()

        # Apply color map to segmentation
        colored_seg = color_map[segmentation]

        # Blend with original image
        alpha = 0.3
        overlay = cv2.addWeighted(image, 1-alpha, colored_seg, alpha, 0)

        return overlay

    def create_segmentation_colormap(self):
        """Create color map for segmentation classes."""
        # Define colors for different classes
        colors = np.array([
            [0, 0, 0],      # 0: background - black
            [128, 0, 0],    # 1: person - red
            [0, 128, 0],    # 2: chair - green
            [128, 128, 0],  # 3: table - yellow
            [0, 0, 128],    # 4: door - blue
            [128, 0, 128],  # 5: obstacle - purple
        ], dtype=np.uint8)

        return colors
```

## Isaac ROS Package Integration

### 4. Create Launch File for Isaac ROS Integration

```python
# isaac_ros_perception_pipeline/isaac_ros_perception_pipeline/isaac_ros_launch.py
from launch import LaunchDescription
from launch_ros.actions import ComposableNodeContainer
from launch_ros.descriptions import ComposableNode
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration

def generate_launch_description():
    """Generate launch description for Isaac ROS perception pipeline."""

    # Declare launch arguments
    namespace_arg = DeclareLaunchArgument(
        'namespace',
        default_value='',
        description='Namespace for the nodes'
    )

    use_composition_arg = DeclareLaunchArgument(
        'use_composition',
        default_value='True',
        description='Use composed container'
    )

    # Isaac ROS DNN Image Encoder Container
    dnn_container = ComposableNodeContainer(
        name='dnn_container',
        namespace='',
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            # Image preprocessor node
            ComposableNode(
                package='isaac_ros_dnn_image_encoder',
                plugin='nvidia::isaac_ros::dnn_inference::ImageEncoderNode',
                name='dnn_image_encoder',
                parameters=[{
                    'input_tensor_name': 'input',
                    'engine_file_path': '/path/to/trt/engine.plan',  # Update with actual path
                    'input_binding_name': 'input',
                    'output_binding_name': 'output',
                    'tensor_format': 'nitros_tensor_list',
                    'image_input_format': 'nitros_image_rgba8',
                    'input_tensor_layout': 'LINEAR',
                    'input_image_width': 640,
                    'input_image_height': 480,
                    'tensor_pool_size': 4,
                    'input_pool_size': 12
                }],
                remappings=[
                    ('encoded_tensor', 'tensor_pub'),
                    ('image', 'camera/image_raw'),
                ],
            ),
            # Image decoder node
            ComposableNode(
                package='isaac_ros_dnn_image_encoder',
                plugin='nvidia::isaac_ros::dnn_inference::ImageDecoderNode',
                name='dnn_image_decoder',
                remappings=[
                    ('tensor_sub', 'tensor_pub'),
                    ('image', 'decoded_image'),
                ],
            ),
        ],
        output='screen',
    )

    # Isaac ROS AprilTag Container
    apriltag_container = ComposableNodeContainer(
        name='apriltag_container',
        namespace='',
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            ComposableNode(
                package='isaac_ros_apriltag',
                plugin='nvidia::isaac_ros::apriltag::AprilTagNode',
                name='apriltag',
                parameters=[{
                    'size': 0.32,  # Tag size in meters
                    'max_tags': 64,
                    'family': 'TAG_36H11',
                    'pose_estimation_method': 'single_tags',
                    'num_hypotheses': 1,
                    'max_hamming': 1,
                    'decimate': 1.0,
                    'blur': 0.0,
                    'refine_edges': True,
                    'refine_decode': False,
                    'refine_pose': False,
                    'debug': False
                }],
                remappings=[
                    ('image', 'camera/image_rect'),
                    ('camera_info', 'camera/camera_info'),
                    ('detections', 'tag_detections'),
                ],
            ),
        ],
        output='screen',
    )

    # Isaac ROS Image Pipeline Container
    image_pipeline_container = ComposableNodeContainer(
        name='image_pipeline_container',
        namespace='',
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            # Rectification node
            ComposableNode(
                package='isaac_ros_image_pipeline',
                plugin='nvidia::isaac_ros::image_pipeline::RectifyNode',
                name='rectify_left',
                parameters=[{
                    'output_width': 640,
                    'output_height': 480,
                    'use_sensor_msg_info': True
                }],
                remappings=[
                    ('image_raw', 'camera/image_raw'),
                    ('camera_info', 'camera/camera_info'),
                    ('image_rect', 'camera/image_rect'),
                    ('camera_info_rect', 'camera/camera_info_rect'),
                ],
            ),
        ],
        output='screen',
    )

    # Isaac ROS PointCloud to LaserScan Container
    pointcloud_container = ComposableNodeContainer(
        name='pointcloud_container',
        namespace='',
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            ComposableNode(
                package='isaac_ros_pointcloud_utils',
                plugin='nvidia::isaac_ros::pointcloud_utils::PointCloudToLaserScanNode',
                name='pointcloud_to_laserscan',
                parameters=[{
                    'target_frame': 'base_link',
                    'min_height': 0.0,
                    'max_height': 1.0,
                    'angle_min': -3.14,
                    'angle_max': 3.14,
                    'angle_increment': 0.0087,
                    'scan_time': 0.1,
                    'range_min': 0.45,
                    'range_max': 10.0,
                    'use_inf': True,
                    'inf_epsilon': 1.0,
                }],
                remappings=[
                    ('cloud_in', 'velodyne_points'),
                    ('scan', 'scan'),
                ],
            ),
        ],
        output='screen',
    )

    # Our custom perception pipeline
    perception_pipeline_container = ComposableNodeContainer(
        name='perception_pipeline_container',
        namespace='',
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            ComposableNode(
                package='isaac_ros_perception_pipeline',
                plugin='isaac_ros_perception_pipeline.perception_pipeline.IsaacPerceptionPipeline',
                name='isaac_perception_pipeline',
                parameters=[{
                    'use_sim_time': False,
                    'log_level': 'info'
                }],
            ),
        ],
        output='screen',
    )

    return LaunchDescription([
        namespace_arg,
        use_composition_arg,
        dnn_container,
        apriltag_container,
        image_pipeline_container,
        pointcloud_container,
        perception_pipeline_container
    ])
```

### 5. Create Isaac ROS Optimized Perception Nodes

```python
# isaac_ros_perception_pipeline/isaac_ros_perception_pipeline/optimized_perception_nodes.py
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from std_msgs.msg import Header
from cv_bridge import CvBridge
import numpy as np
import torch
import tensorrt as trt
import pycuda.driver as cuda
import pycuda.autoinit

class OptimizedObjectDetectionNode(Node):
    """
    GPU-optimized object detection node using TensorRT
    """
    def __init__(self):
        super().__init__('optimized_object_detection')

        # Initialize CV Bridge
        self.cv_bridge = CvBridge()

        # Setup subscribers and publishers
        self.image_sub = self.create_subscription(
            Image,
            'input_image',
            self.image_callback,
            10
        )

        self.detection_pub = self.create_publisher(
            Detection2DArray,
            'detections',
            10
        )

        # Initialize TensorRT engine
        self.trt_engine = self.load_tensorrt_engine()
        self.context = self.trt_engine.create_execution_context()

        # Allocate GPU memory
        self.allocate_gpu_memory()

        # Performance monitoring
        self.frame_count = 0
        self.start_time = self.get_clock().now()

        self.get_logger().info('Optimized Object Detection Node initialized')

    def load_tensorrt_engine(self):
        """Load pre-optimized TensorRT engine."""
        # Load TensorRT engine from file
        with open('/path/to/tensorrt/engine.plan', 'rb') as f:
            engine_data = f.read()

        runtime = trt.Runtime(trt.Logger(trt.Logger.WARNING))
        engine = runtime.deserialize_cuda_engine(engine_data)

        return engine

    def allocate_gpu_memory(self):
        """Allocate GPU memory for input/output tensors."""
        # Get binding info
        input_binding_idx = self.trt_engine.get_binding_index("input")
        output_binding_idx = self.trt_engine.get_binding_index("output")

        # Get tensor shapes
        input_shape = self.trt_engine.get_binding_shape(input_binding_idx)
        output_shape = self.trt_engine.get_binding_shape(output_binding_idx)

        # Allocate GPU memory
        self.input_size = trt.volume(input_shape) * self.trt_engine.max_batch_size * 4  # 4 bytes per float32
        self.output_size = trt.volume(output_shape) * self.trt_engine.max_batch_size * 4

        self.input_buffer = cuda.mem_alloc(self.input_size)
        self.output_buffer = cuda.mem_alloc(self.output_size)

        # Create CUDA stream
        self.stream = cuda.Stream()

        self.get_logger().info(f'Allocated {self.input_size/1024/1024:.2f}MB for input and {self.output_size/1024/1024:.2f}MB for output')

    def image_callback(self, msg):
        """Process incoming image with optimized inference."""
        try:
            # Convert ROS image to OpenCV
            cv_image = self.cv_bridge.imgmsg_to_cv2(msg, desired_encoding='rgb8')

            # Preprocess image for model
            input_tensor = self.preprocess_image(cv_image)

            # Perform inference
            start_time = self.get_clock().now()

            # Copy input to GPU
            cuda.memcpy_htod_async(self.input_buffer, input_tensor, self.stream)

            # Execute inference
            self.context.execute_async_v2(
                bindings=[int(self.input_buffer), int(self.output_buffer)],
                stream_handle=self.stream.handle
            )

            # Copy output from GPU
            output_data = np.empty(self.output_size // 4, dtype=np.float32)
            cuda.memcpy_dtoh_async(output_data, self.output_buffer, self.stream)
            self.stream.synchronize()

            end_time = self.get_clock().now()
            inference_time = (end_time - start_time).nanoseconds / 1e6  # ms

            # Process outputs
            detections = self.process_outputs(output_data)

            # Publish detections
            detection_msg = self.create_detection_message(detections, msg.header)
            self.detection_pub.publish(detection_msg)

            # Performance monitoring
            self.frame_count += 1
            if self.frame_count % 50 == 0:
                current_time = self.get_clock().now()
                elapsed = (current_time - self.start_time).nanoseconds / 1e9
                fps = self.frame_count / elapsed
                self.get_logger().info(f'Object Detection: {fps:.2f} FPS, {inference_time:.2f} ms')

        except Exception as e:
            self.get_logger().error(f'Error in object detection: {e}')

    def preprocess_image(self, image):
        """Preprocess image for the model."""
        # Resize image to model input size (e.g., 640x640)
        h, w = image.shape[:2]
        input_h, input_w = 640, 640

        # Resize while maintaining aspect ratio
        scale = min(input_w / w, input_h / h)
        new_w, new_h = int(w * scale), int(h * scale)
        resized = cv2.resize(image, (new_w, new_h))

        # Pad to input size
        pad_w = (input_w - new_w) // 2
        pad_h = (input_h - new_h) // 2
        padded = np.zeros((input_h, input_w, 3), dtype=np.uint8)
        padded[pad_h:pad_h+new_h, pad_w:pad_w+new_w] = resized

        # Normalize and change to RGB format
        normalized = padded.astype(np.float32) / 255.0
        normalized = np.transpose(normalized, (2, 0, 1))  # HWC to CHW
        normalized = np.expand_dims(normalized, axis=0)   # Add batch dimension

        return np.ascontiguousarray(normalized)

    def process_outputs(self, output_data):
        """Process raw model outputs into detections."""
        # This would depend on your specific model output format
        # For YOLO-like models, you'd typically decode bounding boxes, confidences, and class probabilities
        detections = []

        # Placeholder implementation - replace with actual output processing
        # based on your model's output format
        num_detections = output_data.shape[0] if len(output_data.shape) > 0 else 0

        for i in range(min(num_detections, 100)):  # Limit to 100 detections
            # Extract detection parameters (this is model-specific)
            # For example, if output is [batch, num_detections, 6] where last dim is [x, y, w, h, conf, class]
            if output_data.shape[-1] >= 6:
                detection = {
                    'bbox': output_data[i, :4],
                    'confidence': output_data[i, 4],
                    'class_id': int(output_data[i, 5])
                }
                if detection['confidence'] > 0.5:  # Confidence threshold
                    detections.append(detection)

        return detections

    def create_detection_message(self, detections, header):
        """Create Detection2DArray message from detections."""
        detection_array = Detection2DArray()
        detection_array.header = header

        for detection in detections:
            detection_msg = Detection2D()
            detection_msg.header = header

            # Set bounding box
            bbox = BoundingBox2D()
            bbox.center.x = float(detection['bbox'][0])
            bbox.center.y = float(detection['bbox'][1])
            bbox.size_x = float(detection['bbox'][2])
            bbox.size_y = float(detection['bbox'][3])
            detection_msg.bbox = bbox

            # Set results
            result = ObjectHypothesisWithPose()
            result.hypothesis.class_id = str(detection['class_id'])
            result.hypothesis.score = float(detection['confidence'])
            detection_msg.results = [result]

            detection_array.detections.append(detection_msg)

        return detection_array


class OptimizedSegmentationNode(Node):
    """
    GPU-optimized semantic segmentation node using TensorRT
    """
    def __init__(self):
        super().__init__('optimized_segmentation')

        # Initialize CV Bridge
        self.cv_bridge = CvBridge()

        # Setup subscribers and publishers
        self.image_sub = self.create_subscription(
            Image,
            'input_image',
            self.image_callback,
            10
        )

        self.segmentation_pub = self.create_publisher(
            Image,
            'segmentation',
            10
        )

        # Initialize TensorRT engine for segmentation
        self.trt_engine = self.load_segmentation_engine()
        self.context = self.trt_engine.create_execution_context()

        # Allocate GPU memory
        self.allocate_gpu_memory()

        self.get_logger().info('Optimized Segmentation Node initialized')

    def load_segmentation_engine(self):
        """Load TensorRT engine for segmentation model."""
        # Similar to object detection, but for segmentation model
        pass

    def allocate_gpu_memory(self):
        """Allocate GPU memory for segmentation tensors."""
        # Similar to object detection allocation
        pass

    def image_callback(self, msg):
        """Process image for segmentation."""
        try:
            # Convert ROS image to OpenCV
            cv_image = self.cv_bridge.imgmsg_to_cv2(msg, desired_encoding='rgb8')

            # Perform segmentation inference
            segmentation = self.perform_segmentation(cv_image)

            # Publish segmentation result
            seg_msg = self.cv_bridge.cv2_to_imgmsg(segmentation, encoding="mono8")
            seg_msg.header = msg.header
            self.segmentation_pub.publish(seg_msg)

        except Exception as e:
            self.get_logger().error(f'Error in segmentation: {e}')

    def perform_segmentation(self, image):
        """Perform segmentation inference."""
        # Preprocess image
        input_tensor = self.preprocess_image(image)

        # Run inference (similar to object detection but for segmentation)
        # Copy to GPU, execute, copy back

        # Post-process to get segmentation mask
        segmentation_mask = self.postprocess_output()

        return segmentation_mask

    def preprocess_image(self, image):
        """Preprocess image for segmentation model."""
        # Resize to model input size
        input_h, input_w = 512, 512  # Example size
        resized = cv2.resize(image, (input_w, input_h))

        # Normalize
        normalized = resized.astype(np.float32) / 255.0
        normalized = np.transpose(normalized, (2, 0, 1))  # HWC to CHW
        normalized = np.expand_dims(normalized, axis=0)   # Add batch dimension

        return np.ascontiguousarray(normalized)

    def postprocess_output(self):
        """Post-process segmentation output."""
        # Convert raw output to segmentation mask
        # This would involve argmax over class dimension
        pass
```

## Sensor Fusion Implementation

### 6. Create Sensor Fusion Node

```python
# isaac_ros_perception_pipeline/isaac_ros_perception_pipeline/sensor_fusion.py
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, PointCloud2, CameraInfo
from geometry_msgs.msg import PoseArray, Point
from std_msgs.msg import Header
from cv_bridge import CvBridge
import numpy as np
import sensor_msgs.point_cloud2 as pc2
from scipy.spatial.transform import Rotation as R

class SensorFusionNode(Node):
    """
    Multi-sensor fusion node combining camera, LiDAR, and IMU data
    """
    def __init__(self):
        super().__init__('sensor_fusion')

        # Initialize CV Bridge
        self.cv_bridge = CvBridge()

        # Setup subscribers for multiple sensors
        self.rgb_sub = self.create_subscription(
            Image, 'camera/rgb/image_raw', self.rgb_callback, 10
        )
        self.depth_sub = self.create_subscription(
            Image, 'camera/depth/image_raw', self.depth_callback, 10
        )
        self.lidar_sub = self.create_subscription(
            PointCloud2, 'velodyne_points', self.lidar_callback, 10
        )
        self.camera_info_sub = self.create_subscription(
            CameraInfo, 'camera/rgb/camera_info', self.camera_info_callback, 10
        )

        # Publisher for fused results
        self.fused_objects_pub = self.create_publisher(
            PoseArray, 'fused_objects', 10
        )
        self.fused_pointcloud_pub = self.create_publisher(
            PointCloud2, 'fused_pointcloud', 10
        )

        # Data buffers for temporal fusion
        self.data_buffers = {
            'rgb': [],
            'depth': [],
            'lidar': [],
            'camera_info': None
        }

        # Transformation matrices (these should be properly calibrated)
        self.camera_to_lidar = np.eye(4)  # Placeholder - needs calibration
        self.lidar_to_base = np.eye(4)    # Placeholder - needs calibration

        # Fusion parameters
        self.temporal_window = 0.1  # 100ms window for temporal fusion
        self.spatial_threshold = 0.1  # 10cm threshold for spatial association

        self.get_logger().info('Sensor Fusion Node initialized')

    def rgb_callback(self, msg):
        """Process RGB image data."""
        try:
            # Convert to OpenCV
            cv_image = self.cv_bridge.imgmsg_to_cv2(msg, desired_encoding='passthrough')

            # Store with timestamp
            self.data_buffers['rgb'].append({
                'data': cv_image,
                'timestamp': msg.header.stamp,
                'header': msg.header
            })

            # Keep only recent data within temporal window
            self.cleanup_old_data('rgb')

            # Trigger fusion if we have sufficient data
            self.attempt_fusion()

        except Exception as e:
            self.get_logger().error(f'Error processing RGB: {e}')

    def depth_callback(self, msg):
        """Process depth image data."""
        try:
            depth_image = self.cv_bridge.imgmsg_to_cv2(msg, desired_encoding='passthrough')

            self.data_buffers['depth'].append({
                'data': depth_image,
                'timestamp': msg.header.stamp,
                'header': msg.header
            })

            self.cleanup_old_data('depth')
            self.attempt_fusion()

        except Exception as e:
            self.get_logger().error(f'Error processing depth: {e}')

    def lidar_callback(self, msg):
        """Process LiDAR point cloud data."""
        try:
            # Convert PointCloud2 to numpy array
            points = pc2.read_points(msg, field_names=("x", "y", "z"), skip_nans=True)
            pointcloud = np.array(list(points))

            self.data_buffers['lidar'].append({
                'data': pointcloud,
                'timestamp': msg.header.stamp,
                'header': msg.header
            })

            self.cleanup_old_data('lidar')
            self.attempt_fusion()

        except Exception as e:
            self.get_logger().error(f'Error processing LiDAR: {e}')

    def camera_info_callback(self, msg):
        """Process camera calibration information."""
        self.data_buffers['camera_info'] = msg

    def cleanup_old_data(self, sensor_type):
        """Remove old data outside the temporal window."""
        if sensor_type == 'camera_info':
            return  # Camera info doesn't change frequently

        current_time = self.get_clock().now()
        window_start = current_time.nanoseconds / 1e9 - self.temporal_window

        # Filter out old data
        self.data_buffers[sensor_type] = [
            item for item in self.data_buffers[sensor_type]
            if (item['header'].stamp.sec + item['header'].stamp.nanosec / 1e9) >= window_start
        ]

    def attempt_fusion(self):
        """Attempt to fuse available sensor data."""
        # Check if we have data from all required sensors
        if (len(self.data_buffers['rgb']) > 0 and
            len(self.data_buffers['lidar']) > 0 and
            self.data_buffers['camera_info'] is not None):

            # Get the most recent data
            latest_rgb = self.data_buffers['rgb'][-1]
            latest_lidar = self.data_buffers['lidar'][-1]

            # Perform fusion
            fused_result = self.perform_sensor_fusion(
                latest_rgb['data'],
                latest_lidar['data'],
                self.data_buffers['camera_info']
            )

            # Publish results
            self.publish_fused_results(fused_result, latest_rgb['header'])

    def perform_sensor_fusion(self, rgb_image, lidar_points, camera_info):
        """Perform multi-sensor fusion."""
        fused_objects = []

        # Step 1: Extract objects from RGB image (use detections from other nodes)
        # For this example, we'll simulate object detection results
        simulated_detections = self.simulate_object_detection(rgb_image)

        # Step 2: Project 2D detections to 3D space using depth and camera parameters
        for detection in simulated_detections:
            # Project 2D bounding box center to 3D
            center_2d = (int(detection['bbox'][0] + detection['bbox'][2] / 2),
                        int(detection['bbox'][1] + detection['bbox'][3] / 2))

            # Get depth at center point
            depth_value = self.get_depth_at_point(
                center_2d,
                self.get_latest_depth_image(),
                camera_info
            )

            if depth_value > 0:
                # Convert 2D point + depth to 3D point in camera frame
                point_3d_cam = self.pixel_to_3d(
                    center_2d[0], center_2d[1], depth_value, camera_info
                )

                # Transform to LiDAR frame
                point_3d_lidar = self.transform_point(
                    point_3d_cam, self.camera_to_lidar
                )

                # Associate with LiDAR points
                associated_points = self.find_nearby_points(
                    point_3d_lidar[:3], lidar_points, self.spatial_threshold
                )

                # Create fused object
                fused_object = {
                    'type': detection['class'],
                    'position': point_3d_lidar[:3],
                    'confidence': detection['confidence'],
                    'lidar_points': associated_points
                }

                fused_objects.append(fused_object)

        return fused_objects

    def simulate_object_detection(self, image):
        """Simulate object detection results."""
        # In a real system, this would come from the object detection node
        # For simulation, return some dummy detections
        return [
            {
                'bbox': [100, 100, 200, 200],  # [x, y, width, height]
                'class': 'person',
                'confidence': 0.9
            },
            {
                'bbox': [300, 200, 150, 150],
                'class': 'chair',
                'confidence': 0.85
            }
        ]

    def get_latest_depth_image(self):
        """Get the latest depth image."""
        if self.data_buffers['depth']:
            return self.data_buffers['depth'][-1]['data']
        return None

    def get_depth_at_point(self, point_2d, depth_image, camera_info):
        """Get depth value at a 2D point."""
        if depth_image is None:
            return 0

        x, y = point_2d
        if 0 <= x < depth_image.shape[1] and 0 <= y < depth_image.shape[0]:
            return depth_image[y, x]
        return 0

    def pixel_to_3d(self, u, v, depth, camera_info):
        """Convert 2D pixel coordinates + depth to 3D point."""
        # Get camera intrinsic parameters
        cx = camera_info.k[2]  # Principal point x
        cy = camera_info.k[5]  # Principal point y
        fx = camera_info.k[0]  # Focal length x
        fy = camera_info.k[4]  # Focal length y

        # Convert to 3D point in camera frame
        x = (u - cx) * depth / fx
        y = (v - cy) * depth / fy
        z = depth

        return np.array([x, y, z, 1.0])  # Homogeneous coordinates

    def transform_point(self, point, transform_matrix):
        """Transform a 3D point using a 4x4 transformation matrix."""
        return transform_matrix @ point

    def find_nearby_points(self, center, points, threshold):
        """Find LiDAR points near a given center point."""
        if points.size == 0:
            return []

        # Calculate distances
        distances = np.linalg.norm(points - center, axis=1)

        # Return points within threshold
        nearby_mask = distances <= threshold
        return points[nearby_mask] if np.any(nearby_mask) else np.array([])

    def publish_fused_results(self, fused_objects, header):
        """Publish fused perception results."""
        # Create PoseArray message
        pose_array = PoseArray()
        pose_array.header = header

        for obj in fused_objects:
            pose = Pose()
            pose.position.x = float(obj['position'][0])
            pose.position.y = float(obj['position'][1])
            pose.position.z = float(obj['position'][2])

            # Set orientation (identity for now)
            pose.orientation.w = 1.0

            pose_array.poses.append(pose)

        self.fused_objects_pub.publish(pose_array)
```

## Performance Optimization

### 7. Create Performance Monitoring and Optimization Tools

```python
# isaac_ros_perception_pipeline/isaac_ros_perception_pipeline/performance_monitor.py
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float32, Int32
from sensor_msgs.msg import Image
from builtin_interfaces.msg import Time
import time
import psutil
import GPUtil
from collections import deque
import numpy as np

class PerformanceMonitor(Node):
    """
    Performance monitoring for Isaac ROS perception pipeline
    """
    def __init__(self):
        super().__init__('performance_monitor')

        # Publishers for performance metrics
        self.fps_pub = self.create_publisher(Float32, 'performance/fps', 10)
        self.cpu_usage_pub = self.create_publisher(Float32, 'performance/cpu_usage', 10)
        self.gpu_usage_pub = self.create_publisher(Float32, 'performance/gpu_usage', 10)
        self.memory_usage_pub = self.create_publisher(Float32, 'performance/memory_usage', 10)
        self.processing_time_pub = self.create_publisher(Float32, 'performance/processing_time', 10)

        # Performance tracking
        self.frame_times = deque(maxlen=100)
        self.start_times = {}
        self.frame_count = 0
        self.last_report_time = self.get_clock().now()

        # Setup timers
        self.report_timer = self.create_timer(1.0, self.report_performance)

        self.get_logger().info('Performance Monitor initialized')

    def start_frame_timer(self, frame_id):
        """Start timing for a specific frame."""
        self.start_times[frame_id] = time.time()

    def end_frame_timer(self, frame_id):
        """End timing for a specific frame and record."""
        if frame_id in self.start_times:
            end_time = time.time()
            processing_time = end_time - self.start_times[frame_id]
            self.frame_times.append(processing_time)
            del self.start_times[frame_id]

            # Publish processing time
            time_msg = Float32()
            time_msg.data = float(processing_time * 1000)  # Convert to ms
            self.processing_time_pub.publish(time_msg)

    def report_performance(self):
        """Report current performance metrics."""
        # Calculate FPS
        if len(self.frame_times) > 0:
            avg_processing_time = np.mean(self.frame_times)
            fps = 1.0 / avg_processing_time if avg_processing_time > 0 else 0

            fps_msg = Float32()
            fps_msg.data = float(fps)
            self.fps_pub.publish(fps_msg)

        # CPU usage
        cpu_percent = psutil.cpu_percent()
        cpu_msg = Float32()
        cpu_msg.data = float(cpu_percent)
        self.cpu_usage_pub.publish(cpu_msg)

        # Memory usage
        memory_percent = psutil.virtual_memory().percent
        memory_msg = Float32()
        memory_msg.data = float(memory_percent)
        self.memory_usage_pub.publish(memory_msg)

        # GPU usage (if available)
        try:
            gpus = GPUtil.getGPUs()
            if gpus:
                gpu_load = gpus[0].load * 100  # Load as percentage
                gpu_msg = Float32()
                gpu_msg.data = float(gpu_load)
                self.gpu_usage_pub.publish(gpu_msg)
        except:
            # GPU monitoring not available
            pass

        self.get_logger().info(
            f'Performance: FPS={fps:.2f}, CPU={cpu_percent:.1f}%, '
            f'Memory={memory_percent:.1f}%'
        )

class AdaptivePipelineOptimizer(Node):
    """
    Adaptive optimizer that adjusts pipeline parameters based on performance
    """
    def __init__(self):
        super().__init__('adaptive_optimizer')

        # Subscribe to performance metrics
        self.fps_sub = self.create_subscription(
            Float32, 'performance/fps', self.fps_callback, 10
        )
        self.cpu_sub = self.create_subscription(
            Float32, 'performance/cpu_usage', self.cpu_callback, 10
        )
        self.gpu_sub = self.create_subscription(
            Float32, 'performance/gpu_usage', self.gpu_callback, 10
        )

        # Parameters that can be adjusted
        self.current_params = {
            'detection_confidence': 0.5,
            'processing_resolution': [640, 480],
            'pipeline_frequency': 30,
            'max_objects': 20
        }

        # Performance targets
        self.targets = {
            'min_fps': 20.0,
            'max_cpu': 80.0,
            'max_gpu': 90.0
        }

        # Setup optimization timer
        self.optimization_timer = self.create_timer(5.0, self.optimize_parameters)

        self.get_logger().info('Adaptive Pipeline Optimizer initialized')

    def fps_callback(self, msg):
        """Handle FPS feedback."""
        self.current_fps = msg.data

    def cpu_callback(self, msg):
        """Handle CPU usage feedback."""
        self.current_cpu = msg.data

    def gpu_callback(self, msg):
        """Handle GPU usage feedback."""
        self.current_gpu = msg.data

    def optimize_parameters(self):
        """Adjust pipeline parameters based on current performance."""
        adjustments_needed = False

        # If FPS is too low, reduce computational load
        if hasattr(self, 'current_fps') and self.current_fps < self.targets['min_fps']:
            # Reduce detection confidence threshold to get fewer but faster detections
            if self.current_params['detection_confidence'] > 0.3:
                self.current_params['detection_confidence'] -= 0.05
                adjustments_needed = True

            # Reduce processing resolution
            if self.current_params['processing_resolution'][0] > 320:
                new_res = [max(320, res // 2) for res in self.current_params['processing_resolution']]
                self.current_params['processing_resolution'] = new_res
                adjustments_needed = True

        # If CPU/GPU usage is too high, reduce load
        if (hasattr(self, 'current_cpu') and self.current_cpu > self.targets['max_cpu']) or \
           (hasattr(self, 'current_gpu') and self.current_gpu > self.targets['max_gpu']):
            # Reduce max objects to process
            if self.current_params['max_objects'] > 5:
                self.current_params['max_objects'] -= 5
                adjustments_needed = True

        if adjustments_needed:
            self.apply_parameter_changes()
            self.get_logger().info(f'Adjusted parameters: {self.current_params}')

    def apply_parameter_changes(self):
        """Apply parameter changes to the perception pipeline."""
        # This would involve calling services to update parameters
        # in the perception nodes
        pass
```

## Complete Launch File

### 8. Create Complete Launch File

```python
# isaac_ros_perception_pipeline/launch/perception_pipeline.launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import ComposableNodeContainer
from launch_ros.descriptions import ComposableNode

def generate_launch_description():
    """Generate launch description for complete Isaac ROS perception pipeline."""

    # Launch arguments
    namespace_arg = DeclareLaunchArgument(
        'namespace',
        default_value='perception',
        description='Namespace for the nodes'
    )

    use_composition_arg = DeclareLaunchArgument(
        'use_composition',
        default_value='True',
        description='Use composed container'
    )

    # Optimized object detection container
    detection_container = ComposableNodeContainer(
        name='detection_container',
        namespace='perception',
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            ComposableNode(
                package='isaac_ros_perception_pipeline',
                plugin='isaac_ros_perception_pipeline.optimized_perception_nodes.OptimizedObjectDetectionNode',
                name='object_detection',
                parameters=[{
                    'use_sim_time': False,
                }],
                remappings=[
                    ('input_image', '/camera/rgb/image_raw'),
                    ('detections', 'detections'),
                ],
            ),
        ],
        output='screen',
    )

    # Optimized segmentation container
    segmentation_container = ComposableNodeContainer(
        name='segmentation_container',
        namespace='perception',
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            ComposableNode(
                package='isaac_ros_perception_pipeline',
                plugin='isaac_ros_perception_pipeline.optimized_perception_nodes.OptimizedSegmentationNode',
                name='segmentation',
                parameters=[{
                    'use_sim_time': False,
                }],
                remappings=[
                    ('input_image', '/camera/rgb/image_raw'),
                    ('segmentation', 'segmentation'),
                ],
            ),
        ],
        output='screen',
    )

    # Sensor fusion container
    fusion_container = ComposableNodeContainer(
        name='fusion_container',
        namespace='perception',
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            ComposableNode(
                package='isaac_ros_perception_pipeline',
                plugin='isaac_ros_perception_pipeline.sensor_fusion.SensorFusionNode',
                name='sensor_fusion',
                parameters=[{
                    'use_sim_time': False,
                    'temporal_window': 0.1,
                    'spatial_threshold': 0.1
                }],
            ),
        ],
        output='screen',
    )

    # Performance monitoring container
    perf_container = ComposableNodeContainer(
        name='performance_container',
        namespace='perception',
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            ComposableNode(
                package='isaac_ros_perception_pipeline',
                plugin='isaac_ros_perception_pipeline.performance_monitor.PerformanceMonitor',
                name='performance_monitor',
                parameters=[{
                    'use_sim_time': False,
                }],
            ),
            ComposableNode(
                package='isaac_ros_perception_pipeline',
                plugin='isaac_ros_perception_pipeline.performance_monitor.AdaptivePipelineOptimizer',
                name='adaptive_optimizer',
                parameters=[{
                    'use_sim_time': False,
                }],
            ),
        ],
        output='screen',
    )

    return LaunchDescription([
        namespace_arg,
        use_composition_arg,
        detection_container,
        segmentation_container,
        fusion_container,
        perf_container
    ])
```

## Running the Tutorial

### 9. Build and Run Instructions

```bash
# Build the package
cd ~/isaac_ros_ws
colcon build --packages-select isaac_ros_perception_pipeline
source install/setup.bash

# Run the complete perception pipeline
ros2 launch isaac_ros_perception_pipeline perception_pipeline.launch.py

# Or run individual components
ros2 run isaac_ros_perception_pipeline perception_pipeline
```

### 10. Test the Pipeline

```python
# test_perception_pipeline.py
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from cv_bridge import CvBridge
import cv2
import numpy as np

class PerceptionTester(Node):
    def __init__(self):
        super().__init__('perception_tester')
        self.cv_bridge = CvBridge()

        # Create a test publisher
        self.test_pub = self.create_publisher(Image, '/test_camera/image_raw', 10)

        # Timer to send test images
        self.timer = self.create_timer(1.0, self.send_test_image)
        self.frame_count = 0

        self.get_logger().info('Perception Tester initialized')

    def send_test_image(self):
        """Send a test image for processing."""
        # Create a synthetic test image
        height, width = 480, 640
        image = np.zeros((height, width, 3), dtype=np.uint8)

        # Add some synthetic objects
        cv2.rectangle(image, (100, 100), (200, 200), (255, 0, 0), -1)  # Blue rectangle
        cv2.circle(image, (300, 300), 50, (0, 255, 0), -1)  # Green circle
        cv2.putText(image, 'TEST', (150, 150), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)

        # Convert to ROS message and publish
        img_msg = self.cv_bridge.cv2_to_imgmsg(image, encoding="bgr8")
        img_msg.header.stamp = self.get_clock().now().to_msg()
        img_msg.header.frame_id = 'test_camera'

        self.test_pub.publish(img_msg)
        self.frame_count += 1

        self.get_logger().info(f'Published test image {self.frame_count}')

def main(args=None):
    rclpy.init(args=args)
    tester = PerceptionTester()

    try:
        rclpy.spin(tester)
    except KeyboardInterrupt:
        pass
    finally:
        tester.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Best Practices and Optimization Tips

### 11. Best Practices for Isaac ROS Perception

```python
class IsaacPerceptionBestPractices:
    @staticmethod
    def get_best_practices():
        """Return best practices for Isaac ROS perception pipelines."""
        practices = {
            "performance_optimization": [
                "Use TensorRT optimized models for inference",
                "Implement efficient memory management with CUDA",
                "Use multi-threaded containers for parallel processing",
                "Optimize data types (use float16 instead of float32 when possible)",
                "Implement batch processing where applicable"
            ],
            "integration_tips": [
                "Use Nitros type system for efficient data transfer",
                "Implement proper time synchronization between sensors",
                "Use appropriate QoS settings for real-time performance",
                "Implement graceful degradation when resources are limited"
            ],
            "calibration_requirements": [
                "Properly calibrate camera intrinsics and extrinsics",
                "Verify sensor mounting positions and orientations",
                "Test temporal synchronization between sensors",
                "Validate coordinate frame transformations"
            ],
            "deployment_considerations": [
                "Test on target hardware before deployment",
                "Monitor power consumption and thermal limits",
                "Implement proper error handling and recovery",
                "Use lightweight models for edge deployment"
            ]
        }
        return practices

    @staticmethod
    def optimization_checklist():
        """Checklist for optimizing Isaac ROS perception pipelines."""
        checklist = """
        Isaac ROS Perception Optimization Checklist:

        1. Model Optimization:
           [ ] Convert models to TensorRT format
           [ ] Use INT8 quantization where precision allows
           [ ] Optimize model architecture for target hardware

        2. Memory Management:
           [ ] Use CUDA memory pools to reduce allocation overhead
           [ ] Implement zero-copy data transfer where possible
           [ ] Monitor GPU memory usage and optimize accordingly

        3. Pipeline Design:
           [ ] Use composable nodes for efficient inter-process communication
           [ ] Implement proper data synchronization
           [ ] Design modular components for easy testing and replacement

        4. Performance Monitoring:
           [ ] Implement real-time performance monitoring
           [ ] Set up alerts for performance degradation
           [ ] Monitor resource utilization (GPU, CPU, memory)

        5. Testing and Validation:
           [ ] Test with real sensor data
           [ ] Validate accuracy with ground truth data
           [ ] Test under various environmental conditions
        """
        return checklist
```

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Set up and configure Isaac ROS perception packages
- Implement GPU-accelerated perception nodes using TensorRT
- Create sensor fusion systems combining multiple modalities
- Optimize perception pipelines for real-time performance
- Monitor and adaptively adjust pipeline parameters
- Deploy perception systems on humanoid robot platforms

**Difficulty**: Advanced
**Estimated Time**: 120-180 minutes