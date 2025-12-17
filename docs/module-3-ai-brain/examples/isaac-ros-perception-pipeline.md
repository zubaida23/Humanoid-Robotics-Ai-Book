# Isaac ROS Perception Pipeline Examples

## Overview

This example demonstrates complete Isaac ROS perception pipelines for humanoid robots. These pipelines leverage NVIDIA's hardware acceleration to process sensor data in real-time for perception tasks.

## Complete Isaac ROS Perception Pipeline

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo
from geometry_msgs.msg import PointStamped
from vision_msgs.msg import Detection2DArray, ObjectHypothesisWithPose
from std_msgs.msg import Header
import cv2
import numpy as np
from cv_bridge import CvBridge
import torch
import torchvision.transforms as T
from isaac_ros.perception import DetectionProcessor

class IsaacROSPerceptionPipeline(Node):
    """
    Complete Isaac ROS perception pipeline for humanoid robot perception
    """
    def __init__(self):
        super().__init__('isaac_ros_perception_pipeline')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # Publishers for different perception outputs
        self.detection_pub = self.create_publisher(Detection2DArray, 'detections', 10)
        self.depth_pub = self.create_publisher(Image, 'depth_map', 10)
        self.segmentation_pub = self.create_publisher(Image, 'segmentation', 10)

        # Subscribers for sensor inputs
        self.image_sub = self.create_subscription(
            Image,
            'camera/image_raw',
            self.image_callback,
            10
        )

        self.camera_info_sub = self.create_subscription(
            CameraInfo,
            'camera/camera_info',
            self.camera_info_callback,
            10
        )

        # Initialize perception models
        self.setup_perception_models()

        # Processing timer
        self.timer = self.create_timer(0.1, self.process_pipeline)

        self.latest_image = None
        self.camera_info = None
        self.processing_enabled = True

    def setup_perception_models(self):
        """
        Setup perception models for object detection, segmentation, and depth estimation
        """
        # Object detection model (using YOLO or similar)
        self.detection_model = self.load_detection_model()

        # Semantic segmentation model
        self.segmentation_model = self.load_segmentation_model()

        # Depth estimation model
        self.depth_model = self.load_depth_model()

        self.get_logger().info('Perception models initialized')

    def load_detection_model(self):
        """
        Load object detection model optimized for Isaac ROS
        """
        # Example: Load a TensorRT optimized model
        # In practice, this would load a model from Isaac ROS package
        try:
            import torch_tensorrt
            # Load pre-trained detection model
            model = torch.hub.load('ultralytics/yolov5', 'yolov5s', pretrained=True)
            model.eval()
            return model
        except Exception as e:
            self.get_logger().error(f'Failed to load detection model: {e}')
            return None

    def load_segmentation_model(self):
        """
        Load semantic segmentation model
        """
        try:
            # Load segmentation model (e.g., DeepLab, SegNet)
            import segmentation_models_pytorch as smp
            model = smp.Unet(
                encoder_name="resnet50",
                encoder_weights="imagenet",
                in_channels=3,
                classes=21  # COCO dataset classes
            )
            model.eval()
            return model
        except Exception as e:
            self.get_logger().error(f'Failed to load segmentation model: {e}')
            return None

    def load_depth_model(self):
        """
        Load depth estimation model
        """
        try:
            # Load monocular depth estimation model
            import torchvision.models as models
            model = models.raft_large(pretrained=True)
            model.eval()
            return model
        except Exception as e:
            self.get_logger().error(f'Failed to load depth model: {e}')
            return None

    def image_callback(self, msg):
        """
        Callback for incoming camera images
        """
        try:
            # Convert ROS Image message to OpenCV image
            cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')
            self.latest_image = cv_image
        except Exception as e:
            self.get_logger().error(f'Error converting image: {e}')

    def camera_info_callback(self, msg):
        """
        Callback for camera information
        """
        self.camera_info = msg

    def process_pipeline(self):
        """
        Main perception pipeline processing function
        """
        if self.latest_image is None or self.detection_model is None:
            return

        # Process image through all perception models
        detections = self.run_object_detection(self.latest_image)
        segmentation = self.run_segmentation(self.latest_image)
        depth_map = self.run_depth_estimation(self.latest_image)

        # Publish results
        if detections is not None:
            self.publish_detections(detections)

        if segmentation is not None:
            self.publish_segmentation(segmentation)

        if depth_map is not None:
            self.publish_depth(depth_map)

    def run_object_detection(self, image):
        """
        Run object detection on the input image
        """
        try:
            # Preprocess image for model
            input_tensor = T.ToTensor()(image).unsqueeze(0)

            # Run inference
            with torch.no_grad():
                results = self.detection_model(input_tensor)

            # Process detection results
            detections = self.process_detection_results(results, image.shape)
            return detections
        except Exception as e:
            self.get_logger().error(f'Error in object detection: {e}')
            return None

    def process_detection_results(self, results, image_shape):
        """
        Process raw detection results into Detection2DArray message
        """
        try:
            # Extract detection results (this is a simplified example)
            # In practice, you'd parse the model output properly
            detections = Detection2DArray()
            detections.header = Header()
            detections.header.stamp = self.get_clock().now().to_msg()
            detections.header.frame_id = 'camera_link'

            # Example: Parse YOLO results
            if hasattr(results, 'xyxy') and results.xyxy[0] is not None:
                for detection in results.xyxy[0]:
                    x1, y1, x2, y2, conf, cls = detection

                    detection_2d = Detection2D()
                    detection_2d.header = detections.header
                    detection_2d.bbox.center.x = (x1 + x2) / 2
                    detection_2d.bbox.center.y = (y1 + y2) / 2
                    detection_2d.bbox.size_x = x2 - x1
                    detection_2d.bbox.size_y = y2 - y1

                    hypothesis = ObjectHypothesisWithPose()
                    hypothesis.id = int(cls)
                    hypothesis.score = float(conf)
                    detection_2d.results.append(hypothesis)

                    detections.detections.append(detection_2d)

            return detections
        except Exception as e:
            self.get_logger().error(f'Error processing detection results: {e}')
            return None

    def run_segmentation(self, image):
        """
        Run semantic segmentation on the input image
        """
        try:
            # Preprocess image
            transform = T.Compose([
                T.ToPILImage(),
                T.Resize((480, 640)),
                T.ToTensor(),
                T.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
            ])

            input_tensor = transform(image).unsqueeze(0)

            with torch.no_grad():
                output = self.segmentation_model(input_tensor)

            # Convert segmentation output to image format
            segmentation_map = torch.argmax(output, dim=1).squeeze().cpu().numpy()

            # Convert to ROS Image message
            seg_image_msg = self.bridge.cv2_to_imgmsg(segmentation_map.astype(np.uint8), encoding='mono8')
            return seg_image_msg
        except Exception as e:
            self.get_logger().error(f'Error in segmentation: {e}')
            return None

    def run_depth_estimation(self, image):
        """
        Run depth estimation on the input image
        """
        try:
            # Preprocess image for depth estimation
            input_tensor = T.ToTensor()(image).unsqueeze(0)

            with torch.no_grad():
                depth_output = self.depth_model(input_tensor)

            # Extract depth map from output
            depth_map = depth_output[0].squeeze().cpu().numpy()

            # Normalize depth values for visualization
            depth_normalized = cv2.normalize(depth_map, None, 0, 255, cv2.NORM_MINMAX, dtype=cv2.CV_8UC1)

            # Convert to ROS Image message
            depth_image_msg = self.bridge.cv2_to_imgmsg(depth_normalized, encoding='mono8')
            return depth_image_msg
        except Exception as e:
            self.get_logger().error(f'Error in depth estimation: {e}')
            return None

    def publish_detections(self, detections):
        """
        Publish detection results
        """
        self.detection_pub.publish(detections)

    def publish_segmentation(self, segmentation_msg):
        """
        Publish segmentation results
        """
        self.segmentation_pub.publish(segmentation_msg)

    def publish_depth(self, depth_msg):
        """
        Publish depth map
        """
        self.depth_pub.publish(depth_msg)

def main(args=None):
    """
    Main function to run the Isaac ROS perception pipeline
    """
    rclpy.init(args=args)

    perception_pipeline = IsaacROSPerceptionPipeline()

    try:
        rclpy.spin(perception_pipeline)
    except KeyboardInterrupt:
        perception_pipeline.get_logger().info('Shutting down perception pipeline...')
    finally:
        perception_pipeline.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Isaac ROS Multi-Sensor Fusion Example

```python
class IsaacROSMultiSensorFusion(Node):
    """
    Example of fusing multiple sensors in Isaac ROS for enhanced perception
    """
    def __init__(self):
        super().__init__('isaac_ros_sensor_fusion')

        # Subscribers for different sensors
        self.camera_sub = self.create_subscription(
            Image, 'camera/image_raw', self.camera_callback, 10
        )

        self.lidar_sub = self.create_subscription(
            PointCloud2, 'lidar/points', self.lidar_callback, 10
        )

        self.imu_sub = self.create_subscription(
            Imu, 'imu/data', self.imu_callback, 10
        )

        # Publisher for fused perception results
        self.fused_detection_pub = self.create_publisher(
            Detection3DArray, 'fused_detections', 10
        )

        # Buffer for sensor data synchronization
        self.camera_buffer = []
        self.lidar_buffer = []
        self.imu_buffer = []

        # TF buffer for coordinate transformations
        self.tf_buffer = tf2_ros.Buffer()
        self.tf_listener = tf2_ros.TransformListener(self.tf_buffer, self)

    def camera_callback(self, msg):
        """
        Process camera data and store in buffer
        """
        self.camera_buffer.append(msg)
        # Keep only recent messages to avoid buffer overflow
        if len(self.camera_buffer) > 10:
            self.camera_buffer.pop(0)

    def lidar_callback(self, msg):
        """
        Process LiDAR data and store in buffer
        """
        self.lidar_buffer.append(msg)
        if len(self.lidar_buffer) > 10:
            self.lidar_buffer.pop(0)

    def imu_callback(self, msg):
        """
        Process IMU data and store in buffer
        """
        self.imu_buffer.append(msg)
        if len(self.imu_buffer) > 10:
            self.imu_buffer.pop(0)

    def fuse_sensor_data(self):
        """
        Fuse data from multiple sensors for enhanced perception
        """
        # Find temporally aligned sensor data
        aligned_data = self.find_aligned_sensor_data()

        if aligned_data is None:
            return None

        camera_msg, lidar_msg, imu_msg = aligned_data

        # Convert camera image to detections
        cv_image = self.bridge.imgmsg_to_cv2(camera_msg, desired_encoding='bgr8')
        camera_detections = self.run_2d_detection(cv_image)

        # Process LiDAR data
        lidar_points = self.process_lidar_data(lidar_msg)

        # Transform 2D detections to 3D using camera intrinsics and LiDAR data
        fused_detections = self.project_2d_to_3d(
            camera_detections, lidar_points, camera_msg.header
        )

        return fused_detections

    def find_aligned_sensor_data(self):
        """
        Find sensor data that is temporally aligned
        """
        # Simple temporal alignment based on timestamps
        # In practice, use message_filters for proper synchronization
        if not (self.camera_buffer and self.lidar_buffer and self.imu_buffer):
            return None

        # Find closest timestamps
        camera_msg = self.camera_buffer[-1]
        lidar_msg = self.lidar_buffer[-1]
        imu_msg = self.imu_buffer[-1]

        # Check if timestamps are within acceptable range
        time_diff = abs(
            camera_msg.header.stamp.sec - lidar_msg.header.stamp.sec +
            (camera_msg.header.stamp.nanosec - lidar_msg.header.stamp.nanosec) * 1e-9
        )

        if time_diff < 0.1:  # 100ms tolerance
            return camera_msg, lidar_msg, imu_msg
        else:
            return None

    def project_2d_to_3d(self, detections_2d, lidar_points, header):
        """
        Project 2D detections to 3D space using LiDAR data
        """
        try:
            # Transform LiDAR points to camera frame
            camera_frame = 'camera_link'
            lidar_frame = 'lidar_link'

            transform = self.tf_buffer.lookup_transform(
                camera_frame, lidar_frame, rclpy.time.Time()
            )

            # Project 3D points to 2D image coordinates
            # This is a simplified example - in practice, use proper projection matrices
            fused_detections = Detection3DArray()
            fused_detections.header = header

            for detection in detections_2d.detections:
                # Find corresponding 3D points in LiDAR data
                bbox_center_x = int(detection.bbox.center.x)
                bbox_center_y = int(detection.bbox.center.y)

                # Find 3D points that correspond to the 2D detection
                # This would involve reverse projection and clustering
                detection_3d = self.create_3d_detection_from_2d(
                    detection, lidar_points, transform
                )

                if detection_3d is not None:
                    fused_detections.detections.append(detection_3d)

            return fused_detections
        except Exception as e:
            self.get_logger().error(f'Error in 2D to 3D projection: {e}')
            return None

def create_3d_detection_from_2d(self, detection_2d, lidar_points, transform):
    """
    Create 3D detection from 2D detection and LiDAR points
    """
    # This is a complex process involving:
    # 1. Reverse projection from 2D image coordinates to 3D rays
    # 2. Finding LiDAR points that correspond to the detection region
    # 3. Clustering those points to form 3D bounding boxes
    # 4. Estimating object properties (size, orientation, etc.)

    detection_3d = Detection3D()
    detection_3d.header = detection_2d.header

    # Simplified example - in practice, implement full 2D-3D fusion algorithm
    detection_3d.bbox.center.position.x = 1.0  # Placeholder
    detection_3d.bbox.center.position.y = 0.5
    detection_3d.bbox.center.position.z = 0.0
    detection_3d.bbox.size.x = 0.5
    detection_3d.bbox.size.y = 0.3
    detection_3d.bbox.size.z = 0.8

    return detection_3d
```

## Performance Optimization Example

```python
class OptimizedIsaacPerceptionPipeline(Node):
    """
    Optimized Isaac ROS perception pipeline with performance considerations
    """
    def __init__(self):
        super().__init__('optimized_isaac_perception')

        # Use CUDA for GPU acceleration
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

        # Initialize models on GPU
        self.detection_model = self.load_detection_model().to(self.device)
        self.segmentation_model = self.load_segmentation_model().to(self.device)

        # Use TensorRT for optimized inference
        self.use_tensorrt = True
        if self.use_tensorrt:
            self.optimize_models_with_tensorrt()

        # Pipeline optimization parameters
        self.pipeline_rate = 30  # Hz
        self.batch_size = 1  # Process single frames for real-time response

        # Memory management
        self.image_queue = []
        self.max_queue_size = 5

    def optimize_models_with_tensorrt(self):
        """
        Optimize models using TensorRT for faster inference
        """
        try:
            import torch_tensorrt

            # Optimize detection model
            self.detection_model = torch_tensorrt.compile(
                self.detection_model,
                inputs=[torch_tensorrt.Input(
                    min_shape=[1, 3, 480, 640],
                    opt_shape=[1, 3, 720, 1280],
                    max_shape=[1, 3, 1080, 1920]
                )],
                enabled_precisions={torch.float, torch.half}
            )

            # Optimize segmentation model
            self.segmentation_model = torch_tensorrt.compile(
                self.segmentation_model,
                inputs=[torch_tensorrt.Input(
                    min_shape=[1, 3, 256, 256],
                    opt_shape=[1, 3, 512, 512],
                    max_shape=[1, 3, 1024, 1024]
                )],
                enabled_precisions={torch.float, torch.half}
            )

            self.get_logger().info('Models optimized with TensorRT')
        except Exception as e:
            self.get_logger().warn(f'TensorRT optimization failed: {e}')

    def process_pipeline_optimized(self):
        """
        Optimized pipeline processing with performance considerations
        """
        if not self.image_queue:
            return

        # Process batch of images
        batch_images = self.get_batch_from_queue()

        # Move to GPU
        batch_tensor = torch.stack(batch_images).to(self.device)

        # Run optimized inference
        with torch.no_grad():
            if self.use_tensorrt:
                detections = self.detection_model(batch_tensor)
                segmentation = self.segmentation_model(batch_tensor)
            else:
                detections = self.detection_model(batch_tensor)
                segmentation = self.segmentation_model(batch_tensor)

        # Process results back on CPU
        detections_cpu = detections.cpu()
        segmentation_cpu = segmentation.cpu()

        # Publish results
        self.publish_results(detections_cpu, segmentation_cpu)

def main(args=None):
    """
    Main function with performance monitoring
    """
    rclpy.init(args=args)

    # Initialize performance monitoring
    import psutil
    import time

    start_time = time.time()
    perception_pipeline = OptimizedIsaacPerceptionPipeline()

    try:
        rclpy.spin(perception_pipeline)
    except KeyboardInterrupt:
        perception_pipeline.get_logger().info('Shutting down perception pipeline...')
    finally:
        end_time = time.time()
        total_time = end_time - start_time
        cpu_percent = psutil.cpu_percent()
        memory_percent = psutil.virtual_memory().percent

        perception_pipeline.get_logger().info(
            f'Pipeline ran for {total_time:.2f}s, '
            f'CPU: {cpu_percent}%, Memory: {memory_percent}%'
        )

        perception_pipeline.destroy_node()
        rclpy.shutdown()
```

## Launch File Example

Create a launch file to run the complete perception pipeline:

```xml
<!-- isaac_ros_perception_pipeline.launch.py -->
from launch import LaunchDescription
from launch_ros.actions import Node
from ament_index_python.packages import get_package_share_directory
import os

def generate_launch_description():
    config = os.path.join(
        get_package_share_directory('isaac_ros_perception_examples'),
        'config',
        'perception_pipeline.yaml'
    )

    perception_pipeline = Node(
        package='isaac_ros_perception_examples',
        executable='perception_pipeline',
        name='isaac_ros_perception_pipeline',
        parameters=[config],
        output='screen'
    )

    return LaunchDescription([
        perception_pipeline
    ])
```

This example provides a comprehensive Isaac ROS perception pipeline implementation with GPU acceleration, multi-sensor fusion, and performance optimization techniques for humanoid robot perception systems.