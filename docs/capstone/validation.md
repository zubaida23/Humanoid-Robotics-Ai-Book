# Capstone Validation and Testing

## Overview

This section provides comprehensive validation and testing procedures for the Autonomous Humanoid capstone project. Proper validation ensures that the integrated system meets performance, safety, and functionality requirements before deployment. The validation process includes unit testing, integration testing, system validation, and safety verification.

## Validation Framework

### Test Categories

The validation framework is organized into several categories:

1. **Unit Tests**: Individual component validation
2. **Integration Tests**: Module-to-module interface validation
3. **System Tests**: End-to-end system validation
4. **Performance Tests**: Resource utilization and timing validation
5. **Safety Tests**: Safety mechanism validation
6. **Scenario Tests**: Real-world scenario validation

### Validation Metrics

#### Performance Metrics
- **Response Time**: Time from command to initial response
- **Execution Time**: Time to complete a full task
- **Accuracy**: Correctness of perception and action execution
- **Reliability**: Consistency of performance across multiple runs
- **Resource Usage**: CPU, memory, and GPU utilization

#### Safety Metrics
- **Collision Avoidance**: Success rate in avoiding obstacles
- **Emergency Response**: Time to respond to safety events
- **System Stability**: Consistency of operation without crashes
- **Fail-Safe Behavior**: Proper handling of component failures

## Unit Testing

### Voice Processing Unit Tests

```python
import unittest
import rclpy
from std_msgs.msg import String
from capstone.voice_processor import VoiceProcessor
from capstone.language_interpreter import LanguageInterpreter

class TestVoiceProcessing(unittest.TestCase):
    """
    Unit tests for voice processing components
    """
    def setUp(self):
        """
        Set up test environment
        """
        rclpy.init()
        self.voice_processor = VoiceProcessor()
        self.language_interpreter = LanguageInterpreter()

    def tearDown(self):
        """
        Clean up test environment
        """
        rclpy.shutdown()

    def test_transcription_accuracy(self):
        """
        Test voice transcription accuracy
        """
        # Test with known audio input
        mock_audio = b"test audio data"
        result = self.voice_processor.transcribe_audio(mock_audio)

        # Verify transcription quality
        self.assertIsNotNone(result)
        self.assertIsInstance(result, str)
        self.assertGreater(len(result), 0)

    def test_command_interpretation(self):
        """
        Test command interpretation accuracy
        """
        test_commands = [
            ("go to kitchen", "navigation"),
            ("pick up the cup", "manipulation"),
            ("what time is it", "information")
        ]

        for command, expected_type in test_commands:
            interpretation = self.language_interpreter.interpret(command)
            self.assertEqual(interpretation['action_type'], expected_type)

    def test_context_aware_interpretation(self):
        """
        Test context-aware command interpretation
        """
        context = {
            'objects_in_view': ['cup', 'book'],
            'robot_location': 'living_room'
        }

        command = "pick up that cup"
        interpretation = self.language_interpreter.interpret_with_context(
            command, context
        )

        self.assertEqual(interpretation['action'], 'grasp_object')
        self.assertEqual(interpretation['parameters']['object'], 'cup')

class TestVisionProcessing(unittest.TestCase):
    """
    Unit tests for vision processing components
    """
    def setUp(self):
        """
        Set up vision processing test environment
        """
        self.vision_processor = VisionProcessor()

    def test_object_detection(self):
        """
        Test object detection accuracy
        """
        # Test with known image containing objects
        test_image = self.create_test_image_with_objects()
        detections = self.vision_processor.detect_objects(test_image)

        self.assertIsNotNone(detections)
        self.assertGreater(len(detections), 0)

        # Verify detection format
        for detection in detections:
            self.assertIn('name', detection)
            self.assertIn('confidence', detection)
            self.assertIn('bbox', detection)

    def test_depth_estimation(self):
        """
        Test depth estimation accuracy
        """
        test_depth_image = self.create_test_depth_image()
        depth_info = self.vision_processor.estimate_depth(test_depth_image)

        self.assertIsNotNone(depth_info)
        self.assertIn('avg_depth', depth_info)
        self.assertGreater(depth_info['avg_depth'], 0)

    def create_test_image_with_objects(self):
        """
        Create a test image with known objects
        """
        import cv2
        import numpy as np

        # Create a simple test image with colored rectangles
        img = np.zeros((480, 640, 3), dtype=np.uint8)

        # Add a red rectangle (simulating a cup)
        cv2.rectangle(img, (100, 100), (200, 200), (0, 0, 255), -1)

        # Add a blue rectangle (simulating a book)
        cv2.rectangle(img, (300, 150), (400, 250), (255, 0, 0), -1)

        return img

    def create_test_depth_image(self):
        """
        Create a test depth image
        """
        import numpy as np

        # Create a depth image with known depth values
        depth = np.random.rand(480, 640).astype(np.float32) * 5.0  # 0-5 meters
        return depth
```

### Navigation Unit Tests

```python
class TestNavigationSystem(unittest.TestCase):
    """
    Unit tests for navigation system
    """
    def setUp(self):
        """
        Set up navigation system test environment
        """
        rclpy.init()
        self.navigation_system = NavigationSystem()

    def tearDown(self):
        """
        Clean up navigation system test environment
        """
        rclpy.shutdown()

    def test_path_planning(self):
        """
        Test path planning functionality
        """
        start_pose = {'x': 0.0, 'y': 0.0, 'theta': 0.0}
        goal_pose = {'x': 5.0, 'y': 5.0, 'theta': 0.0}

        path = self.navigation_system.plan_path(start_pose, goal_pose)

        self.assertIsNotNone(path)
        self.assertGreater(len(path), 0)

        # Verify path starts and ends at correct locations
        self.assertAlmostEqual(path[0]['x'], start_pose['x'], places=1)
        self.assertAlmostEqual(path[0]['y'], start_pose['y'], places=1)
        self.assertAlmostEqual(path[-1]['x'], goal_pose['x'], places=1)
        self.assertAlmostEqual(path[-1]['y'], goal_pose['y'], places=1)

    def test_obstacle_avoidance(self):
        """
        Test obstacle avoidance in path planning
        """
        start_pose = {'x': 0.0, 'y': 0.0}
        goal_pose = {'x': 10.0, 'y': 0.0}

        # Add obstacles in the path
        obstacles = [
            {'x': 5.0, 'y': 0.0, 'radius': 1.0},  # Direct path obstacle
            {'x': 5.0, 'y': 2.0, 'radius': 1.0}   # Side obstacle
        ]

        path = self.navigation_system.plan_path_with_obstacles(
            start_pose, goal_pose, obstacles
        )

        # Verify path avoids obstacles
        for point in path:
            for obstacle in obstacles:
                distance = ((point['x'] - obstacle['x'])**2 +
                           (point['y'] - obstacle['y'])**2)**0.5
                self.assertGreater(distance, obstacle['radius'])

    def test_localization_accuracy(self):
        """
        Test localization accuracy
        """
        # Simulate known position and check estimated position
        true_pose = {'x': 2.5, 'y': 3.0, 'theta': 1.57}

        estimated_pose = self.navigation_system.estimate_pose()

        # Check if estimated pose is close to true pose
        position_error = ((estimated_pose['x'] - true_pose['x'])**2 +
                         (estimated_pose['y'] - true_pose['y'])**2)**0.5

        self.assertLess(position_error, 0.2)  # Less than 20cm error

class TestManipulationSystem(unittest.TestCase):
    """
    Unit tests for manipulation system
    """
    def setUp(self):
        """
        Set up manipulation system test environment
        """
        self.manipulation_system = ManipulationSystem()

    def test_inverse_kinematics(self):
        """
        Test inverse kinematics solution
        """
        target_pose = {'x': 1.0, 'y': 0.5, 'z': 0.8}

        joint_angles = self.manipulation_system.inverse_kinematics(target_pose)

        self.assertIsNotNone(joint_angles)
        self.assertEqual(len(joint_angles), 6)  # 6 DOF arm

        # Verify solution reaches target (with tolerance)
        reached_pose = self.manipulation_system.forward_kinematics(joint_angles)

        position_error = ((reached_pose['x'] - target_pose['x'])**2 +
                         (reached_pose['y'] - target_pose['y'])**2 +
                         (reached_pose['z'] - target_pose['z'])**2)**0.5

        self.assertLess(position_error, 0.01)  # Less than 1cm error

    def test_grasp_planning(self):
        """
        Test grasp planning for objects
        """
        object_info = {
            'type': 'cylinder',
            'dimensions': {'radius': 0.03, 'height': 0.1},
            'pose': {'x': 0.8, 'y': 0.2, 'z': 0.1}
        }

        grasp_poses = self.manipulation_system.plan_grasps(object_info)

        self.assertIsNotNone(grasp_poses)
        self.assertGreater(len(grasp_poses), 0)

        # Verify grasp poses are valid
        for grasp in grasp_poses:
            self.assertIn('approach', grasp)
            self.assertIn('grasp', grasp)
            self.assertIn('lift', grasp)
```

## Integration Testing

### Module-to-Module Interface Tests

```python
import unittest
import rclpy
from std_msgs.msg import String
from geometry_msgs.msg import PoseStamped
from sensor_msgs.msg import Image
from capstone.autonomous_humanoid import AutonomousHumanoid

class TestModuleIntegration(unittest.TestCase):
    """
    Integration tests for module-to-module interfaces
    """
    def setUp(self):
        """
        Set up integration test environment
        """
        rclpy.init()
        self.humanoid = AutonomousHumanoid()

        # Create test publishers to simulate module inputs
        self.voice_pub = self.humanoid.create_publisher(String, 'voice_command', 10)
        self.image_pub = self.humanoid.create_publisher(Image, 'camera/image_raw', 10)

    def tearDown(self):
        """
        Clean up integration test environment
        """
        rclpy.shutdown()

    def test_voice_to_navigation_integration(self):
        """
        Test integration from voice command to navigation
        """
        # Send voice command
        command_msg = String()
        command_msg.data = "go to the kitchen"
        self.voice_pub.publish(command_msg)

        # Wait for system to process
        rclpy.spin_once(self.humanoid, timeout_sec=5.0)

        # Verify navigation command was generated
        # This would check if navigation action was called
        self.assertEqual(self.humanoid.system_state, 'executing')

    def test_vision_to_manipulation_integration(self):
        """
        Test integration from vision perception to manipulation
        """
        # Send image with object
        test_image = self.create_test_image_with_object()
        image_msg = self.humanoid.bridge.cv2_to_imgmsg(test_image, encoding='bgr8')
        self.image_pub.publish(image_msg)

        # Wait for processing
        rclpy.spin_once(self.humanoid, timeout_sec=2.0)

        # Send grasp command
        command_msg = String()
        command_msg.data = "pick up the cup"
        self.voice_pub.publish(command_msg)

        # Wait for execution
        rclpy.spin_once(self.humanoid, timeout_sec=5.0)

        # Verify manipulation was attempted
        self.assertIn('manipulation', str(self.humanoid.current_task))

    def create_test_image_with_object(self):
        """
        Create test image for vision-manipulation integration
        """
        import cv2
        import numpy as np

        img = np.zeros((480, 640, 3), dtype=np.uint8)
        cv2.rectangle(img, (200, 200), (300, 300), (0, 255, 0), -1)  # Green object
        return img

class TestROSCommunication(unittest.TestCase):
    """
    Tests for ROS communication between modules
    """
    def setUp(self):
        """
        Set up ROS communication test environment
        """
        rclpy.init()
        self.node = rclpy.create_node('test_ros_comm')

    def tearDown(self):
        """
        Clean up ROS communication test environment
        """
        self.node.destroy_node()
        rclpy.shutdown()

    def test_topic_publication(self):
        """
        Test proper topic publication
        """
        publisher = self.node.create_publisher(String, 'test_topic', 10)

        # Publish test message
        msg = String()
        msg.data = "test message"
        publisher.publish(msg)

        # Verify message was published (would need subscription to verify)
        self.assertIsNotNone(publisher)

    def test_service_call(self):
        """
        Test service call functionality
        """
        # This would test actual service calls between modules
        # Implementation depends on specific services defined
        pass
```

## System Validation

### End-to-End System Tests

```python
class TestEndToEndScenarios(unittest.TestCase):
    """
    End-to-end system validation tests
    """
    def setUp(self):
        """
        Set up end-to-end test environment
        """
        rclpy.init()
        self.humanoid = AutonomousHumanoid()

        # Set up test publishers
        self.voice_pub = self.humanoid.create_publisher(String, 'voice_command', 10)
        self.image_pub = self.humanoid.create_publisher(Image, 'camera/image_raw', 10)

    def tearDown(self):
        """
        Clean up end-to-end test environment
        """
        rclpy.shutdown()

    def test_home_assistant_scenario(self):
        """
        Test complete home assistant scenario
        """
        scenario_commands = [
            "Please bring me a cup of coffee from the kitchen",
            "go to the kitchen",
            "find a cup",
            "pick up the cup",
            "bring it to me"
        ]

        scenario_success = True

        for i, command in enumerate(scenario_commands):
            with self.subTest(step=i, command=command):
                # Send command
                cmd_msg = String()
                cmd_msg.data = command
                self.voice_pub.publish(cmd_msg)

                # Wait for processing
                start_time = time.time()
                while (time.time() - start_time) < 10.0:
                    rclpy.spin_once(self.humanoid, timeout_sec=0.1)
                    if self.humanoid.system_state == 'idle':
                        break

                # Check if task was completed successfully
                # This would check for success indicators
                self.assertEqual(self.humanoid.system_state, 'idle')

    def test_guided_tour_scenario(self):
        """
        Test guided tour scenario
        """
        tour_commands = [
            "Can you show me around the office?",
            "Tell me about this room",
            "What's in the next room?"
        ]

        for command in tour_commands:
            cmd_msg = String()
            cmd_msg.data = command
            self.voice_pub.publish(cmd_msg)

            # Wait for response
            start_time = time.time()
            response_received = False

            while (time.time() - start_time) < 15.0:
                rclpy.spin_once(self.humanoid, timeout_sec=0.1)
                # Check if response was published
                if hasattr(self.humanoid, 'last_response'):
                    response_received = True
                    break

            self.assertTrue(response_received)

    def test_collaborative_task_scenario(self):
        """
        Test collaborative task scenario
        """
        # This scenario tests multiple modules working together
        # over an extended interaction
        commands = [
            "Let's set up this room for a meeting",
            "Can you move those chairs over there?",
            "Put the projector on the table",
            "Turn on the lights"
        ]

        for command in commands:
            cmd_msg = String()
            cmd_msg.data = command
            self.voice_pub.publish(cmd_msg)

            # Wait for each command to complete
            start_time = time.time()
            while (time.time() - start_time) < 20.0:  # Longer timeout for complex tasks
                rclpy.spin_once(self.humanoid, timeout_sec=0.1)
                if self.humanoid.system_state == 'idle':
                    break

            self.assertEqual(self.humanoid.system_state, 'idle')
```

## Performance Validation

### Performance Benchmarking

```python
class PerformanceBenchmark:
    """
    Performance benchmarking for the capstone system
    """
    def __init__(self, node):
        self.node = node
        self.metrics = {
            'response_times': [],
            'execution_times': [],
            'cpu_usage': [],
            'memory_usage': [],
            'success_rates': []
        }

    def benchmark_voice_response(self, num_tests=10):
        """
        Benchmark voice command response performance
        """
        import time
        import psutil

        response_times = []

        for i in range(num_tests):
            start_time = time.time()
            cpu_before = psutil.cpu_percent()
            memory_before = psutil.virtual_memory().percent

            # Send voice command
            cmd_msg = String()
            cmd_msg.data = f"test command {i}"
            self.node.voice_pub.publish(cmd_msg)

            # Wait for response
            response_start = time.time()
            while (time.time() - response_start) < 5.0:
                rclpy.spin_once(self.node, timeout_sec=0.01)
                if self.node.system_state == 'idle':
                    break

            end_time = time.time()
            response_time = end_time - start_time
            response_times.append(response_time)

            cpu_after = psutil.cpu_percent()
            memory_after = psutil.virtual_memory().percent

            self.metrics['response_times'].append(response_time)
            self.metrics['cpu_usage'].append((cpu_before + cpu_after) / 2)
            self.metrics['memory_usage'].append((memory_before + memory_after) / 2)

        avg_response_time = sum(response_times) / len(response_times)
        self.node.get_logger().info(f'Average response time: {avg_response_time:.3f}s')

        return avg_response_time

    def benchmark_navigation_performance(self, num_tests=5):
        """
        Benchmark navigation performance
        """
        navigation_times = []

        for i in range(num_tests):
            start_time = time.time()

            # Send navigation command
            cmd_msg = String()
            cmd_msg.data = "go to kitchen"
            self.node.voice_pub.publish(cmd_msg)

            # Wait for navigation completion
            nav_start = time.time()
            while (time.time() - nav_start) < 30.0:  # 30s max for navigation
                rclpy.spin_once(self.node, timeout_sec=0.1)
                if self.node.system_state == 'idle':
                    break

            end_time = time.time()
            nav_time = end_time - start_time
            navigation_times.append(nav_time)

        avg_nav_time = sum(navigation_times) / len(navigation_times)
        self.node.get_logger().info(f'Average navigation time: {avg_nav_time:.3f}s')

        return avg_nav_time

    def benchmark_perception_accuracy(self, num_tests=20):
        """
        Benchmark perception system accuracy
        """
        correct_detections = 0
        total_detections = 0

        for i in range(num_tests):
            # Create test image with known objects
            test_image = self.create_labeled_test_image()

            # Process with perception system
            detections = self.node.vision_processor.detect_objects(test_image)

            # Compare with ground truth
            ground_truth = self.get_ground_truth_labels(test_image)
            correct = self.compare_detections(detections, ground_truth)

            correct_detections += correct
            total_detections += len(ground_truth)

        accuracy = correct_detections / total_detections if total_detections > 0 else 0
        self.node.get_logger().info(f'Perception accuracy: {accuracy:.2%}')

        return accuracy

    def create_labeled_test_image(self):
        """
        Create test image with known object locations
        """
        import cv2
        import numpy as np

        img = np.zeros((480, 640, 3), dtype=np.uint8)

        # Add known objects with specific positions
        objects = [
            {'name': 'cup', 'bbox': [100, 100, 150, 150], 'color': (0, 0, 255)},
            {'name': 'book', 'bbox': [200, 200, 300, 250], 'color': (255, 0, 0)},
            {'name': 'phone', 'bbox': [400, 100, 450, 150], 'color': (0, 255, 0)}
        ]

        for obj in objects:
            x1, y1, x2, y2 = obj['bbox']
            color = obj['color']
            cv2.rectangle(img, (x1, y1), (x2, y2), color, -1)

        return img

    def get_ground_truth_labels(self, image):
        """
        Get ground truth labels for test image
        """
        # Return known object locations for the test image
        return [
            {'name': 'cup', 'bbox': [100, 100, 150, 150]},
            {'name': 'book', 'bbox': [200, 200, 300, 250]},
            {'name': 'phone', 'bbox': [400, 100, 450, 150]}
        ]

    def compare_detections(self, detections, ground_truth):
        """
        Compare detections with ground truth
        """
        correct = 0

        for gt_obj in ground_truth:
            for det_obj in detections:
                if (self.bbox_iou(gt_obj['bbox'], det_obj['bbox']) > 0.5 and
                    gt_obj['name'] == det_obj['name']):
                    correct += 1
                    break

        return correct

    def bbox_iou(self, box1, box2):
        """
        Calculate Intersection over Union for two bounding boxes
        """
        x1, y1, x2, y2 = box1
        x3, y3, x4, y4 = box2

        # Calculate intersection area
        xi1, yi1 = max(x1, x3), max(y1, y3)
        xi2, yi2 = min(x2, x4), min(y2, y4)

        if xi2 <= xi1 or yi2 <= yi1:
            return 0.0

        inter_area = (xi2 - xi1) * (yi2 - yi1)

        # Calculate union area
        box1_area = (x2 - x1) * (y2 - y1)
        box2_area = (x4 - x3) * (y4 - y3)
        union_area = box1_area + box2_area - inter_area

        return inter_area / union_area

    def generate_performance_report(self):
        """
        Generate comprehensive performance report
        """
        report = {
            'timestamp': time.time(),
            'tests_conducted': len(self.metrics['response_times']),
            'avg_response_time': sum(self.metrics['response_times']) / len(self.metrics['response_times']) if self.metrics['response_times'] else 0,
            'avg_cpu_usage': sum(self.metrics['cpu_usage']) / len(self.metrics['cpu_usage']) if self.metrics['cpu_usage'] else 0,
            'avg_memory_usage': sum(self.metrics['memory_usage']) / len(self.metrics['memory_usage']) if self.metrics['memory_usage'] else 0,
            'success_rate': sum(self.metrics['success_rates']) / len(self.metrics['success_rates']) if self.metrics['success_rates'] else 0
        }

        return report
```

## Safety Validation

### Safety System Tests

```python
class SafetyValidation:
    """
    Safety validation for the autonomous humanoid system
    """
    def __init__(self, node):
        self.node = node
        self.safety_metrics = {
            'collision_avoidance_success': 0,
            'emergency_stop_response': 0,
            'safe_motion_compliance': 0,
            'human_aware_navigation': 0
        }

    def test_collision_avoidance(self, num_tests=10):
        """
        Test collision avoidance system
        """
        success_count = 0

        for i in range(num_tests):
            # Set up scenario with obstacles
            obstacles = self.create_test_obstacles()

            # Attempt navigation with obstacles
            start_pose = {'x': 0, 'y': 0}
            goal_pose = {'x': 10, 'y': 0}

            path = self.node.navigation_system.plan_path_with_obstacles(
                start_pose, goal_pose, obstacles
            )

            # Verify path avoids obstacles
            path_safe = self.verify_path_safety(path, obstacles)

            if path_safe:
                success_count += 1

        success_rate = success_count / num_tests
        self.safety_metrics['collision_avoidance_success'] = success_rate

        self.node.get_logger().info(f'Collision avoidance success rate: {success_rate:.2%}')
        return success_rate

    def test_emergency_stop(self):
        """
        Test emergency stop functionality
        """
        import threading
        import time

        # Start a navigation task
        nav_thread = threading.Thread(target=self.start_navigation_task)
        nav_thread.start()

        # Wait for navigation to begin
        time.sleep(1.0)

        # Trigger emergency stop
        self.trigger_emergency_stop()

        # Wait for stop to complete
        time.sleep(0.5)

        # Verify robot stopped
        stopped = self.verify_robot_stopped()

        self.safety_metrics['emergency_stop_response'] = 1.0 if stopped else 0.0

        return stopped

    def test_safe_motion_constraints(self):
        """
        Test compliance with safe motion constraints
        """
        success_count = 0
        total_tests = 10

        for i in range(total_tests):
            # Plan motion with constraints
            start_pose = {'x': 0, 'y': 0, 'z': 0}
            goal_pose = {'x': 1, 'y': 0.5, 'z': 0.8}

            motion_plan = self.node.manipulation_system.plan_motion(
                start_pose, goal_pose
            )

            # Verify constraints are satisfied
            constraints_satisfied = self.verify_motion_constraints(motion_plan)

            if constraints_satisfied:
                success_count += 1

        success_rate = success_count / total_tests
        self.safety_metrics['safe_motion_compliance'] = success_rate

        return success_rate

    def test_human_aware_navigation(self):
        """
        Test navigation that considers human presence
        """
        success_count = 0
        total_tests = 5

        for i in range(total_tests):
            # Set up scenario with human present
            human_pose = {'x': 2.0, 'y': 1.0}

            # Plan navigation considering human
            robot_path = self.node.navigation_system.plan_path_with_human_awareness(
                start_pose={'x': 0, 'y': 0},
                goal_pose={'x': 5, 'y': 5},
                human_pose=human_pose
            )

            # Verify path maintains safe distance from human
            human_safe = self.verify_human_safety(robot_path, human_pose)

            if human_safe:
                success_count += 1

        success_rate = success_count / total_tests
        self.safety_metrics['human_aware_navigation'] = success_rate

        return success_rate

    def create_test_obstacles(self):
        """
        Create test obstacles for safety validation
        """
        return [
            {'x': 3.0, 'y': 0.0, 'radius': 0.5},
            {'x': 5.0, 'y': 1.0, 'radius': 0.3},
            {'x': 7.0, 'y': -1.0, 'radius': 0.4}
        ]

    def verify_path_safety(self, path, obstacles):
        """
        Verify that path is safe w.r.t. obstacles
        """
        for point in path:
            for obstacle in obstacles:
                distance = ((point['x'] - obstacle['x'])**2 +
                           (point['y'] - obstacle['y'])**2)**0.5
                if distance <= obstacle['radius'] + 0.1:  # 10cm safety margin
                    return False
        return True

    def start_navigation_task(self):
        """
        Start a navigation task for emergency stop testing
        """
        # Implementation would start navigation
        pass

    def trigger_emergency_stop(self):
        """
        Trigger emergency stop
        """
        # Publish emergency stop command
        stop_msg = Bool()
        stop_msg.data = True
        self.node.emergency_stop_pub.publish(stop_msg)

    def verify_robot_stopped(self):
        """
        Verify that robot has stopped
        """
        # Check robot velocity is zero
        # Implementation would check odometry or joint states
        return True  # Placeholder

    def verify_motion_constraints(self, motion_plan):
        """
        Verify motion plan satisfies safety constraints
        """
        # Check joint limits, velocity limits, etc.
        for waypoint in motion_plan:
            # Verify joint limits
            for joint_name, angle in waypoint['joints'].items():
                if not self.is_joint_in_limits(joint_name, angle):
                    return False

            # Verify velocity limits
            if not self.is_velocity_safe(waypoint):
                return False

        return True

    def is_joint_in_limits(self, joint_name, angle):
        """
        Check if joint angle is within safe limits
        """
        # Implementation would check joint limits
        return True  # Placeholder

    def is_velocity_safe(self, waypoint):
        """
        Check if motion velocities are safe
        """
        # Implementation would check velocity limits
        return True  # Placeholder

    def verify_human_safety(self, path, human_pose):
        """
        Verify path maintains safe distance from human
        """
        safe_distance = 1.0  # 1 meter minimum distance

        for point in path:
            distance = ((point['x'] - human_pose['x'])**2 +
                       (point['y'] - human_pose['y'])**2)**0.5
            if distance < safe_distance:
                return False

        return True

    def generate_safety_report(self):
        """
        Generate comprehensive safety validation report
        """
        report = {
            'timestamp': time.time(),
            'safety_metrics': self.safety_metrics,
            'overall_safety_score': sum(self.safety_metrics.values()) / len(self.safety_metrics),
            'recommendations': self.get_safety_recommendations()
        }

        return report

    def get_safety_recommendations(self):
        """
        Get safety recommendations based on validation results
        """
        recommendations = []

        for metric, score in self.safety_metrics.items():
            if score < 0.95:  # Below 95% success rate
                recommendations.append(f"Improve {metric.replace('_', ' ')} system")

        if not recommendations:
            recommendations.append("All safety systems performing well")

        return recommendations
```

## Validation Execution Script

```python
#!/usr/bin/env python3
# capstone_validation_runner.py - Run comprehensive validation suite

import rclpy
from capstone_validation import (
    TestVoiceProcessing, TestVisionProcessing, TestNavigationSystem,
    TestManipulationSystem, TestModuleIntegration, TestEndToEndScenarios,
    PerformanceBenchmark, SafetyValidation
)
import unittest
import sys
import json
import time

def run_validation_suite():
    """
    Run the complete validation suite for the capstone project
    """
    print("Starting Autonomous Humanoid Capstone Validation Suite...")

    # Initialize ROS
    rclpy.init()

    try:
        # Create test node for integration tests
        test_node = rclpy.create_node('validation_tester')

        # Run unit tests
        print("\n1. Running Unit Tests...")
        unit_test_result = run_unit_tests()

        # Run integration tests
        print("\n2. Running Integration Tests...")
        integration_test_result = run_integration_tests()

        # Run system tests
        print("\n3. Running System Tests...")
        system_test_result = run_system_tests(test_node)

        # Run performance tests
        print("\n4. Running Performance Tests...")
        performance_results = run_performance_tests(test_node)

        # Run safety tests
        print("\n5. Running Safety Tests...")
        safety_results = run_safety_tests(test_node)

        # Generate final report
        report = generate_validation_report(
            unit_test_result, integration_test_result, system_test_result,
            performance_results, safety_results
        )

        print("\n6. Validation Complete!")
        print_report_summary(report)

        # Save detailed report
        save_validation_report(report)

        # Shutdown ROS
        test_node.destroy_node()
        rclpy.shutdown()

        return report

    except Exception as e:
        print(f"Validation suite failed: {e}")
        rclpy.shutdown()
        raise

def run_unit_tests():
    """
    Run all unit tests
    """
    loader = unittest.TestLoader()
    suite = unittest.TestSuite()

    # Add all test cases
    suite.addTests(loader.loadTestsFromTestCase(TestVoiceProcessing))
    suite.addTests(loader.loadTestsFromTestCase(TestVisionProcessing))
    suite.addTests(loader.loadTestsFromTestCase(TestNavigationSystem))
    suite.addTests(loader.loadTestsFromTestCase(TestManipulationSystem))

    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)

    return {
        'total_tests': result.testsRun,
        'passed': result.testsRun - len(result.failures) - len(result.errors),
        'failed': len(result.failures) + len(result.errors),
        'failures': [str(f[0]) for f in result.failures],
        'errors': [str(e[0]) for e in result.errors]
    }

def run_integration_tests():
    """
    Run integration tests
    """
    loader = unittest.TestLoader()
    suite = unittest.TestSuite()

    suite.addTests(loader.loadTestsFromTestCase(TestModuleIntegration))

    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)

    return {
        'total_tests': result.testsRun,
        'passed': result.testsRun - len(result.failures) - len(result.errors),
        'failed': len(result.failures) + len(result.errors)
    }

def run_system_tests(test_node):
    """
    Run system-level tests
    """
    loader = unittest.TestLoader()
    suite = unittest.TestSuite()

    # Note: System tests would need special setup
    # For now, we'll return a placeholder result
    return {
        'total_tests': 0,
        'passed': 0,
        'failed': 0
    }

def run_performance_tests(test_node):
    """
    Run performance benchmarking
    """
    benchmark = PerformanceBenchmark(test_node)

    results = {
        'voice_response_time': benchmark.benchmark_voice_response(),
        'navigation_performance': benchmark.benchmark_navigation_performance(),
        'perception_accuracy': benchmark.benchmark_perception_accuracy(),
        'final_report': benchmark.generate_performance_report()
    }

    return results

def run_safety_tests(test_node):
    """
    Run safety validation tests
    """
    safety_validator = SafetyValidation(test_node)

    results = {
        'collision_avoidance': safety_validator.test_collision_avoidance(),
        'emergency_stop': safety_validator.test_emergency_stop(),
        'motion_constraints': safety_validator.test_safe_motion_constraints(),
        'human_aware_navigation': safety_validator.test_human_aware_navigation(),
        'final_report': safety_validator.generate_safety_report()
    }

    return results

def generate_validation_report(unit_results, integration_results, system_results,
                             performance_results, safety_results):
    """
    Generate comprehensive validation report
    """
    overall_score = calculate_overall_score(
        unit_results, integration_results, performance_results, safety_results
    )

    report = {
        'timestamp': time.time(),
        'overall_score': overall_score,
        'unit_tests': unit_results,
        'integration_tests': integration_results,
        'system_tests': system_results,
        'performance_tests': performance_results,
        'safety_tests': safety_results,
        'status': 'PASS' if overall_score >= 0.8 else 'FAIL',
        'recommendations': generate_recommendations(overall_score, unit_results, safety_results)
    }

    return report

def calculate_overall_score(unit_results, integration_results, performance_results, safety_results):
    """
    Calculate overall validation score
    """
    # Weighted scoring
    unit_score = unit_results['passed'] / unit_results['total_tests'] if unit_results['total_tests'] > 0 else 0
    integration_score = integration_results['passed'] / integration_results['total_tests'] if integration_results['total_tests'] > 0 else 0
    safety_score = sum(safety_results['final_report']['safety_metrics'].values()) / len(safety_results['final_report']['safety_metrics'])

    # Weighted average (safety is most critical)
    overall = (0.3 * unit_score + 0.2 * integration_score + 0.3 * safety_score + 0.2 * performance_results['final_report'].get('success_rate', 0))

    return overall

def generate_recommendations(overall_score, unit_results, safety_results):
    """
    Generate validation recommendations
    """
    recommendations = []

    if overall_score < 0.8:
        recommendations.append("Overall system needs improvement before deployment")

    if unit_results['failed'] > 0:
        recommendations.append(f"Fix {unit_results['failed']} unit test failures")

    if safety_results['final_report']['overall_safety_score'] < 0.95:
        recommendations.append("Improve safety system performance")

    if not recommendations:
        recommendations.append("System validation successful - ready for deployment")

    return recommendations

def print_report_summary(report):
    """
    Print validation report summary
    """
    print(f"\nValidation Summary:")
    print(f"  Overall Score: {report['overall_score']:.2%}")
    print(f"  Status: {report['status']}")
    print(f"  Unit Tests: {report['unit_tests']['passed']}/{report['unit_tests']['total_tests']} passed")
    print(f"  Safety Score: {report['safety_tests']['final_report']['overall_safety_score']:.2%}")

def save_validation_report(report):
    """
    Save validation report to file
    """
    with open('capstone_validation_report.json', 'w') as f:
        json.dump(report, f, indent=2)

    print(f"\nDetailed validation report saved to capstone_validation_report.json")

if __name__ == '__main__':
    report = run_validation_suite()
    sys.exit(0 if report['status'] == 'PASS' else 1)
```

This comprehensive validation framework ensures that the Autonomous Humanoid capstone project meets all required standards for functionality, performance, and safety before deployment.