# Sensor Interfaces (Camera, IMU, LiDAR) - Conceptual Overview

## Introduction to Sensor Integration

In humanoid robotics, sensor integration is fundamental to creating intelligent, responsive systems that can perceive and interact with their environment. Sensors provide the "senses" for the robot, enabling perception, navigation, manipulation, and safe interaction with humans. This section covers the conceptual aspects of integrating various sensors into humanoid robots using ROS 2.

## Sensor Categories for Humanoid Robots

### Perception Sensors
- **Cameras**: Visual information for object recognition, face detection, gesture recognition
- **LiDAR**: 3D environment mapping, obstacle detection, navigation
- **Depth Sensors**: 3D scene understanding, obstacle avoidance

### State Sensors
- **IMU (Inertial Measurement Unit)**: Balance, orientation, motion detection
- **Joint Encoders**: Joint position, velocity, and effort feedback
- **Force/Torque Sensors**: Contact detection, manipulation force control

### Environmental Sensors
- **Microphones**: Speech recognition, sound source localization
- **Temperature/Humidity**: Environmental monitoring
- **Air Quality**: Safety monitoring in certain environments

## Camera Sensor Integration

### Camera Types and Applications

#### RGB Cameras
RGB cameras provide color visual information essential for:
- Object recognition and classification
- Face detection and recognition
- Gesture recognition
- Visual servoing
- Human-robot interaction

#### Depth Cameras
Depth cameras provide 3D spatial information for:
- Obstacle detection and avoidance
- 3D scene reconstruction
- Safe navigation
- Manipulation planning

### Camera Interface Concepts

In ROS 2, cameras publish image data using standard message types:

#### Image Message Structure
```python
# sensor_msgs/msg/Image
class Image:
    std_msgs.msg.Header header  # Timestamp and frame ID
    uint32 height               # Image height in pixels
    uint32 width                # Image width in pixels
    string encoding             # Pixel encoding (e.g., 'rgb8', 'mono8')
    uint8 is_bigendian          # Endianness flag
    uint32 step                 # Full row length in bytes
    uint8[] data               # Image data array
```

#### Camera Info
Camera calibration information is provided separately:
```python
# sensor_msgs/msg/CameraInfo
class CameraInfo:
    std_msgs.msg.Header header
    uint32 height
    uint32 width
    string distortion_model
    float64[] D                 # Distortion coefficients
    float64[] K                 # Intrinsic camera matrix
    float64[] R                 # Rectification matrix
    float64[] P                 # Projection/camera matrix
```

### Camera Integration Patterns

#### Single Camera Node
A camera driver node typically:
1. Interfaces with the physical camera hardware
2. Captures image frames
3. Publishes images to `/camera/image_raw`
4. Publishes camera info to `/camera/camera_info`
5. Handles camera configuration parameters

#### Multiple Camera Systems
For humanoid robots with multiple cameras:
- **Head cameras**: Forward-facing primary vision
- **Eye cameras**: Human-robot interaction
- **Hand cameras**: Manipulation assistance
- **Torso cameras**: Environmental awareness

### Camera Processing Pipeline

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo
from cv_bridge import CvBridge
import cv2

class CameraProcessor(Node):
    def __init__(self):
        super().__init__('camera_processor')

        # Create subscriptions
        self.image_sub = self.create_subscription(
            Image,
            '/camera/image_raw',
            self.image_callback,
            10
        )

        self.info_sub = self.create_subscription(
            CameraInfo,
            '/camera/camera_info',
            self.camera_info_callback,
            10
        )

        # Create publishers for processed data
        self.processed_pub = self.create_publisher(
            Image,
            '/camera/processed_image',
            10
        )

        self.bridge = CvBridge()
        self.camera_info = None

    def image_callback(self, msg):
        """Process incoming camera images"""
        # Convert ROS image to OpenCV format
        cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

        # Apply computer vision processing
        processed_image = self.process_vision(cv_image)

        # Convert back to ROS format
        processed_msg = self.bridge.cv2_to_imgmsg(processed_image, encoding='bgr8')
        processed_msg.header = msg.header

        # Publish processed image
        self.processed_pub.publish(processed_msg)

    def process_vision(self, image):
        """Apply computer vision algorithms"""
        # Example: Face detection
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)

        # Draw rectangles around faces
        for (x, y, w, h) in faces:
            cv2.rectangle(image, (x, y), (x+w, y+h), (255, 0, 0), 2)

        return image

    def camera_info_callback(self, msg):
        """Handle camera calibration information"""
        self.camera_info = msg
```

## IMU Sensor Integration

### IMU Fundamentals

An IMU (Inertial Measurement Unit) typically combines:
- **Accelerometer**: Measures linear acceleration
- **Gyroscope**: Measures angular velocity
- **Magnetometer**: Measures magnetic field (compass)

For humanoid robots, IMUs are crucial for:
- Balance and stability control
- Motion detection and classification
- Orientation estimation
- Fall detection

### IMU Message Structure

```python
# sensor_msgs/msg/Imu
class Imu:
    std_msgs.msg.Header header
    geometry_msgs.msg.Quaternion orientation      # Orientation (x, y, z, w)
    float64[9] orientation_covariance            # Covariance matrix
    geometry_msgs.msg.Vector3 angular_velocity   # Angular velocity (x, y, z)
    float64[9] angular_velocity_covariance       # Covariance matrix
    geometry_msgs.msg.Vector3 linear_acceleration # Linear acceleration (x, y, z)
    float64[9] linear_acceleration_covariance    # Covariance matrix
```

### IMU Integration for Humanoid Balance

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Imu
from geometry_msgs.msg import Vector3
import numpy as np
from tf_transformations import euler_from_quaternion

class BalanceController(Node):
    def __init__(self):
        super().__init__('balance_controller')

        # Subscribe to IMU data
        self.imu_sub = self.create_subscription(
            Imu,
            '/imu/data',
            self.imu_callback,
            10
        )

        # Publishers for control commands
        self.balance_pub = self.create_publisher(
            Vector3,  # Example: balance correction commands
            '/balance_correction',
            10
        )

        self.orientation = None
        self.angular_velocity = None
        self.linear_acceleration = None

    def imu_callback(self, msg):
        """Process IMU data for balance control"""
        # Extract orientation (as quaternion)
        orientation_q = [
            msg.orientation.x,
            msg.orientation.y,
            msg.orientation.z,
            msg.orientation.w
        ]

        # Convert to Euler angles for easier interpretation
        roll, pitch, yaw = euler_from_quaternion(orientation_q)

        # Extract angular velocity
        self.angular_velocity = [
            msg.angular_velocity.x,
            msg.angular_velocity.y,
            msg.angular_velocity.z
        ]

        # Extract linear acceleration
        self.linear_acceleration = [
            msg.linear_acceleration.x,
            msg.linear_acceleration.y,
            msg.linear_acceleration.z
        ]

        # Check balance status
        self.check_balance(roll, pitch, yaw)

    def check_balance(self, roll, pitch, yaw):
        """Evaluate balance based on IMU data"""
        # Define balance thresholds
        max_roll = 0.2  # 11.5 degrees
        max_pitch = 0.2  # 11.5 degrees

        # Check if robot is tilting too much
        if abs(roll) > max_roll or abs(pitch) > max_pitch:
            self.get_logger().warn(f'Balance threshold exceeded: roll={roll:.2f}, pitch={pitch:.2f}')
            self.apply_balance_correction(roll, pitch)
        else:
            self.get_logger().info(f'Balance OK: roll={roll:.2f}, pitch={pitch:.2f}')

    def apply_balance_correction(self, roll, pitch):
        """Generate balance correction commands"""
        correction = Vector3()

        # Simple proportional control (in reality, more complex control needed)
        correction.x = -roll * 10.0  # Roll correction
        correction.y = -pitch * 10.0  # Pitch correction
        correction.z = 0.0

        self.balance_pub.publish(correction)
```

## LiDAR Sensor Integration

### LiDAR Fundamentals

LiDAR (Light Detection and Ranging) sensors provide 2D or 3D range information by measuring the time-of-flight of laser pulses. For humanoid robots, LiDAR is valuable for:
- Environment mapping and localization
- Obstacle detection and avoidance
- Navigation planning
- Safe human-robot interaction

### LiDAR Message Types

#### LaserScan (2D LiDAR)
```python
# sensor_msgs/msg/LaserScan
class LaserScan:
    std_msgs.msg.Header header
    float32 angle_min           # Start angle of the scan [rad]
    float32 angle_max           # End angle of the scan [rad]
    float32 angle_increment     # Angular distance between measurements [rad]
    float32 time_increment      # Time between measurements [seconds]
    float32 scan_time           # Time between scans [seconds]
    float32 range_min           # Minimum range value [m]
    float32 range_max           # Maximum range value [m]
    float32[] ranges            # Range data [m]
    float32[] intensities       # Intensity data [device dependent units]
```

#### PointCloud2 (3D LiDAR)
```python
# sensor_msgs/msg/PointCloud2
class PointCloud2:
    std_msgs.msg.Header header
    uint32 height               # 2D structure of the point cloud
    uint32 width                # Number of points in the cloud
    sensor_msgs.msg.PointField[] fields  # Describes the channels
    bool is_bigendian           # Endianness
    uint32 point_step           # Length of a point in bytes
    uint32 row_step             # Length of a row in bytes
    uint8[] data               # Actual point data
    bool is_dense              # Whether the cloud is dense
```

### LiDAR Processing for Humanoid Navigation

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import LaserScan
from geometry_msgs.msg import Point
import numpy as np

class ObstacleDetector(Node):
    def __init__(self):
        super().__init__('obstacle_detector')

        # Subscribe to LiDAR data
        self.lidar_sub = self.create_subscription(
            LaserScan,
            '/scan',
            self.lidar_callback,
            10
        )

        # Publishers for obstacle information
        self.obstacle_pub = self.create_publisher(
            Point,
            '/nearest_obstacle',
            10
        )

        # Parameters for obstacle detection
        self.min_distance = 0.5  # Minimum distance to consider obstacle
        self.angle_threshold = 30.0 * np.pi / 180.0  # 30 degrees forward

    def lidar_callback(self, msg):
        """Process LiDAR scan for obstacle detection"""
        # Convert angles to array
        angles = np.arange(msg.angle_min, msg.angle_max, msg.angle_increment)

        # Extract valid range measurements
        ranges = np.array(msg.ranges)
        valid_mask = (ranges >= msg.range_min) & (ranges <= msg.range_max) & ~np.isnan(ranges)

        if not np.any(valid_mask):
            return

        # Focus on forward-facing region (front 60 degrees)
        forward_mask = (angles >= -self.angle_threshold) & (angles <= self.angle_threshold)
        combined_mask = valid_mask & forward_mask

        if not np.any(combined_mask):
            return

        # Find minimum distance in forward region
        forward_ranges = ranges[combined_mask]
        min_distance = np.min(forward_ranges)
        min_idx = np.argmin(forward_ranges)

        if min_distance < self.min_distance:
            # Calculate angle to nearest obstacle
            obstacle_angles = angles[combined_mask]
            obstacle_angle = obstacle_angles[min_idx]

            # Convert to Cartesian coordinates
            obstacle_x = min_distance * np.cos(obstacle_angle)
            obstacle_y = min_distance * np.sin(obstacle_angle)

            # Create obstacle message
            obstacle_msg = Point()
            obstacle_msg.x = obstacle_x
            obstacle_msg.y = obstacle_y
            obstacle_msg.z = 0.0

            self.obstacle_pub.publish(obstacle_msg)
            self.get_logger().warn(f'Obstacle detected at {min_distance:.2f}m')
        else:
            self.get_logger().info(f'Clear path: nearest obstacle at {min_distance:.2f}m')
```

## Sensor Fusion Concepts

### Multi-Sensor Integration

Humanoid robots benefit from sensor fusion, combining data from multiple sensors:

#### Kalman Filter Integration
```python
# Conceptual example of sensor fusion
class SensorFusionNode(Node):
    def __init__(self):
        super().__init__('sensor_fusion')

        # Multiple sensor subscriptions
        self.imu_sub = self.create_subscription(Imu, '/imu/data', self.imu_callback, 10)
        self.odom_sub = self.create_subscription(Odometry, '/odom', self.odom_callback, 10)
        self.lidar_sub = self.create_subscription(LaserScan, '/scan', self.lidar_callback, 10)

        # Fused state publisher
        self.fused_state_pub = self.create_publisher(Odometry, '/fused_state', 10)

        # Kalman filter or other fusion algorithm
        self.state_estimator = self.initialize_state_estimator()

    def initialize_state_estimator(self):
        """Initialize Kalman filter or other estimator"""
        # Implementation would include:
        # - State vector (position, velocity, orientation, etc.)
        # - Process model
        # - Measurement models for each sensor
        # - Covariance matrices
        pass
```

### Synchronization Considerations

When integrating multiple sensors, timing synchronization is crucial:
- **Timestamp alignment**: Ensure all sensors are time-synchronized
- **Frequency matching**: Process sensors at appropriate rates
- **Latency compensation**: Account for different sensor latencies

## Quality of Service for Sensors

Different sensors require different QoS settings:

```python
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy, HistoryPolicy

class QoSSensorNode(Node):
    def __init__(self):
        super().__init__('qos_sensor_node')

        # High-frequency sensor data (IMU, joint states) - best effort
        self.imu_sub = self.create_subscription(
            Imu,
            '/imu/data',
            self.imu_callback,
            QoSProfile(
                depth=5,
                reliability=ReliabilityPolicy.BEST_EFFORT,
                durability=DurabilityPolicy.VOLATILE
            )
        )

        # Critical data (safety sensors) - reliable
        self.safety_sub = self.create_subscription(
            LaserScan,
            '/safety_scan',
            self.safety_callback,
            QoSProfile(
                depth=1,
                reliability=ReliabilityPolicy.RELIABLE,
                durability=DurabilityPolicy.VOLATILE
            )
        )

        # Configuration data - transient local
        self.config_sub = self.create_subscription(
            String,
            '/sensor_config',
            self.config_callback,
            QoSProfile(
                depth=1,
                reliability=ReliabilityPolicy.RELIABLE,
                durability=DurabilityPolicy.TRANSIENT_LOCAL
            )
        )
```

## Sensor Management in Humanoid Systems

### Sensor Health Monitoring

```python
class SensorHealthMonitor(Node):
    def __init__(self):
        super().__init__('sensor_health_monitor')

        # Track sensor status
        self.sensor_status = {
            'camera': {'healthy': True, 'last_update': None},
            'imu': {'healthy': True, 'last_update': None},
            'lidar': {'healthy': True, 'last_update': None}
        }

        # Set up timers to check sensor health
        self.health_check_timer = self.create_timer(1.0, self.check_sensor_health)

    def check_sensor_health(self):
        """Monitor sensor health and report issues"""
        current_time = self.get_clock().now()

        for sensor_name, status in self.sensor_status.items():
            if status['last_update'] is not None:
                time_since_update = (current_time - status['last_update']).nanoseconds / 1e9

                if time_since_update > 2.0:  # 2 seconds timeout
                    if status['healthy']:
                        self.get_logger().error(f'{sensor_name} timeout detected')
                        status['healthy'] = False
                else:
                    status['healthy'] = True
```

## Integration with Robot Framework

Sensors integrate with the broader ROS 2 framework through:

1. **TF (Transforms)**: Coordinate frame relationships
2. **Robot State Publisher**: Joint state to transform publishing
3. **Message Filters**: Synchronization of multiple sensor streams
4. **Action Servers**: High-level sensor-based behaviors

Sensor integration is fundamental to creating capable humanoid robots. Properly designed sensor interfaces enable the robot to perceive its environment, maintain balance, navigate safely, and interact effectively with humans and objects in its surroundings.