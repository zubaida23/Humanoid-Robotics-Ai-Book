# Capstone Implementation Guide

## Overview

This guide provides detailed instructions for implementing the Autonomous Humanoid capstone project. It covers the complete integration of all four modules into a functional system that can understand natural language commands, perceive its environment, plan actions, and execute complex behaviors.

## System Architecture

### Main Integration Node

```python
#!/usr/bin/env python3
# autonomous_humanoid.py - Main capstone integration node

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Bool
from sensor_msgs.msg import Image, CameraInfo, Imu, LaserScan
from geometry_msgs.msg import PoseStamped, Twist
from nav_msgs.msg import Odometry
from cv_bridge import CvBridge
import json
import time
from typing import Dict, List, Optional
import threading
import queue

class AutonomousHumanoid(Node):
    """
    Main capstone integration node for autonomous humanoid robot
    """
    def __init__(self):
        super().__init__('autonomous_humanoid')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # Publishers for the integrated system
        self.system_status_pub = self.create_publisher(String, 'autonomous_status', 10)
        self.response_pub = self.create_publisher(String, 'humanoid_response', 10)
        self.system_command_pub = self.create_publisher(String, 'system_commands', 10)

        # Subscribers for all system inputs
        self.voice_sub = self.create_subscription(
            String, 'voice_command', self.voice_callback, 10
        )
        self.image_sub = self.create_subscription(
            Image, 'camera/image_raw', self.image_callback, 10
        )
        self.odom_sub = self.create_subscription(
            Odometry, 'odom', self.odom_callback, 10
        )
        self.imu_sub = self.create_subscription(
            Imu, 'imu/data', self.imu_callback, 10
        )

        # System state management
        self.system_state = 'idle'  # idle, processing, executing, error
        self.current_task = None
        self.robot_pose = None
        self.imu_data = None
        self.vision_data = None
        self.voice_command_queue = queue.Queue()
        self.system_lock = threading.Lock()

        # Integration components (these would be properly initialized)
        self.voice_processor = None  # Would connect to voice processing system
        self.language_interpreter = None  # Would connect to language system
        self.vision_processor = None  # Would connect to perception system
        self.navigation_system = None  # Would connect to Nav2
        self.manipulation_system = None  # Would connect to manipulation system

        # Performance monitoring
        self.start_time = time.time()
        self.task_count = 0
        self.error_count = 0

        # State machine timer
        self.state_timer = self.create_timer(0.1, self.update_system_state)

        self.get_logger().info('Autonomous Humanoid system initialized')

    def voice_callback(self, msg):
        """
        Handle incoming voice commands
        """
        with self.system_lock:
            command = msg.data
            self.get_logger().info(f'Received voice command: {command}')

            # Add to processing queue
            self.voice_command_queue.put({
                'command': command,
                'timestamp': time.time()
            })

            # Process if system is ready
            if self.system_state == 'idle':
                self.process_voice_command(command)

    def image_callback(self, msg):
        """
        Handle incoming vision data
        """
        with self.system_lock:
            self.vision_data = msg

    def odom_callback(self, msg):
        """
        Handle odometry data
        """
        with self.system_lock:
            self.robot_pose = msg.pose.pose

    def imu_callback(self, msg):
        """
        Handle IMU data
        """
        with self.system_lock:
            self.imu_data = msg

    def process_voice_command(self, command: str):
        """
        Process a voice command through the complete pipeline
        """
        try:
            self.system_state = 'processing'
            self.update_status(f'Processing command: {command}')

            # Step 1: Language understanding
            self.get_logger().info('Step 1: Language understanding')
            interpretation = self.interpret_language(command)
            if not interpretation:
                self.handle_error('Could not interpret command')
                return

            # Step 2: Environment perception
            self.get_logger().info('Step 2: Environment perception')
            environment_context = self.perceive_environment()
            if not environment_context:
                self.handle_error('Could not perceive environment')
                return

            # Step 3: Task planning
            self.get_logger().info('Step 3: Task planning')
            task_plan = self.plan_task(interpretation, environment_context)
            if not task_plan:
                self.handle_error('Could not plan task')
                return

            # Step 4: Execution
            self.system_state = 'executing'
            self.current_task = task_plan
            self.update_status(f'Executing task: {task_plan["action"]}')

            self.get_logger().info('Step 4: Task execution')
            success = self.execute_task(task_plan)

            # Step 5: Response
            if success:
                response = f"I have completed the task: {command}"
                self.task_count += 1
            else:
                response = f"I encountered an issue executing: {command}"
                self.error_count += 1

            self.publish_response(response)
            self.system_state = 'idle'
            self.current_task = None
            self.update_status('Ready for next command')

        except Exception as e:
            self.get_logger().error(f'Error in command processing: {e}')
            self.handle_error(f'Processing error: {e}')

    def interpret_language(self, command: str) -> Optional[Dict]:
        """
        Interpret natural language command (integrated with Module 4 VLA)
        """
        # In practice, this would call the VLA system
        # For this example, we'll use a simple rule-based approach
        command_lower = command.lower()

        if any(word in command_lower for word in ['go to', 'navigate', 'move to']):
            location = self.extract_location(command_lower)
            return {
                'action_type': 'navigation',
                'action': 'navigate_to_location',
                'parameters': {'location': location},
                'confidence': 0.9
            }

        elif any(word in command_lower for word in ['pick up', 'grasp', 'get']):
            obj = self.extract_object(command_lower)
            return {
                'action_type': 'manipulation',
                'action': 'grasp_object',
                'parameters': {'object': obj},
                'confidence': 0.8
            }

        elif any(word in command_lower for word in ['tell', 'what', 'describe']):
            return {
                'action_type': 'information',
                'action': 'answer_question',
                'parameters': {'question': command},
                'confidence': 0.95
            }

        else:
            return None

    def perceive_environment(self) -> Dict:
        """
        Perceive environment using integrated vision system (Module 3 AI-Brain)
        """
        if self.vision_data is None:
            return {}

        try:
            # Process current image (integrated with perception pipeline)
            cv_image = self.bridge.imgmsg_to_cv2(self.vision_data, desired_encoding='bgr8')

            # In practice, this would call the perception system
            # For this example, we'll return mock data
            environment_context = {
                'objects': [
                    {'name': 'cup', 'pose': [1.0, 0.5, 0.0], 'confidence': 0.85},
                    {'name': 'chair', 'pose': [2.0, 1.0, 0.0], 'confidence': 0.92}
                ],
                'navigable_areas': ['kitchen', 'living_room'],
                'obstacles': [],
                'robot_pose': self.robot_pose
            }

            return environment_context

        except Exception as e:
            self.get_logger().error(f'Error in environment perception: {e}')
            return {}

    def plan_task(self, interpretation: Dict, context: Dict) -> Optional[Dict]:
        """
        Plan task using integrated planning system (Module 3 AI-Brain)
        """
        action_type = interpretation.get('action_type', '')
        action = interpretation.get('action', '')
        params = interpretation.get('parameters', {})

        if action_type == 'navigation':
            if action == 'navigate_to_location':
                # Plan navigation using Nav2 (Module 1 ROS 2)
                location = params.get('location', 'kitchen')
                return {
                    'action': 'navigation',
                    'target_location': location,
                    'plan': self.create_navigation_plan(location, context),
                    'safety_checks': ['obstacle_free_path', 'reachable']
                }

        elif action_type == 'manipulation':
            if action == 'grasp_object':
                # Plan manipulation using perception and planning
                obj = params.get('object', 'cup')
                obj_pose = self.find_object_pose(obj, context)
                if obj_pose:
                    return {
                        'action': 'manipulation',
                        'target_object': obj,
                        'object_pose': obj_pose,
                        'plan': self.create_manipulation_plan(obj, obj_pose),
                        'safety_checks': ['reachable', 'safe_grasp']
                    }

        return None

    def execute_task(self, task_plan: Dict) -> bool:
        """
        Execute planned task using integrated systems
        """
        action = task_plan['action']

        if action == 'navigation':
            return self.execute_navigation(task_plan)
        elif action == 'manipulation':
            return self.execute_manipulation(task_plan)
        else:
            return False

    def execute_navigation(self, task_plan: Dict) -> bool:
        """
        Execute navigation task using Nav2 (Module 1)
        """
        try:
            target_location = task_plan['target_location']
            plan = task_plan['plan']

            # In practice, this would send NavigateToPose action
            # For this example, we'll simulate navigation
            self.get_logger().info(f'Navigating to {target_location}')

            # Simulate navigation execution
            time.sleep(3)  # Simulate navigation time

            return True

        except Exception as e:
            self.get_logger().error(f'Navigation execution error: {e}')
            return False

    def execute_manipulation(self, task_plan: Dict) -> bool:
        """
        Execute manipulation task using integrated systems
        """
        try:
            target_object = task_plan['target_object']
            object_pose = task_plan['object_pose']

            self.get_logger().info(f'Grasping object {target_object} at {object_pose}')

            # Simulate manipulation execution
            time.sleep(4)  # Simulate manipulation time

            return True

        except Exception as e:
            self.get_logger().error(f'Manipulation execution error: {e}')
            return False

    def create_navigation_plan(self, location: str, context: Dict) -> Dict:
        """
        Create navigation plan (integrated with Module 1 ROS 2)
        """
        # Predefined locations for demonstration
        locations = {
            'kitchen': {'x': 2.0, 'y': 1.0, 'z': 0.0},
            'living_room': {'x': -1.0, 'y': 0.5, 'z': 0.0},
            'bedroom': {'x': 0.0, 'y': -2.0, 'z': 0.0}
        }

        target_pose = locations.get(location, locations['kitchen'])
        return {
            'waypoints': [target_pose],
            'path_constraints': ['collision_free', 'kinematically_valid']
        }

    def create_manipulation_plan(self, obj: str, pose: List[float]) -> Dict:
        """
        Create manipulation plan (integrated with perception and planning)
        """
        return {
            'approach_pose': [pose[0], pose[1], pose[2] + 0.2],  # Approach from above
            'grasp_pose': pose,
            'motion_constraints': ['collision_free', 'joint_limits']
        }

    def find_object_pose(self, obj_name: str, context: Dict) -> Optional[List[float]]:
        """
        Find pose of object in environment context
        """
        for obj in context.get('objects', []):
            if obj['name'] == obj_name:
                return obj['pose']
        return None

    def extract_location(self, command: str) -> str:
        """
        Extract location from command
        """
        locations = ['kitchen', 'living room', 'bedroom', 'office', 'dining room']
        for loc in locations:
            if loc in command:
                return loc.replace(' ', '_')
        return 'kitchen'

    def extract_object(self, command: str) -> str:
        """
        Extract object from command
        """
        objects = ['cup', 'book', 'phone', 'bottle', 'box', 'ball']
        for obj in objects:
            if obj in command:
                return obj
        return 'object'

    def handle_error(self, error_msg: str):
        """
        Handle system errors
        """
        self.get_logger().error(f'System error: {error_msg}')
        self.system_state = 'error'
        self.publish_response(f'System error: {error_msg}')
        time.sleep(1)  # Brief pause before returning to idle
        self.system_state = 'idle'

    def update_system_state(self):
        """
        Update system state and publish status
        """
        status_msg = String()
        status_msg.data = json.dumps({
            'state': self.system_state,
            'current_task': self.current_task['action'] if self.current_task else None,
            'task_count': self.task_count,
            'error_count': self.error_count,
            'uptime': time.time() - self.start_time
        })
        self.system_status_pub.publish(status_msg)

    def publish_response(self, response: str):
        """
        Publish response to user
        """
        response_msg = String()
        response_msg.data = response
        self.response_pub.publish(response_msg)

    def update_status(self, status: str):
        """
        Update system status for logging
        """
        self.get_logger().info(f'System Status: {status}')

def main(args=None):
    """
    Main function for autonomous humanoid system
    """
    rclpy.init(args=args)
    humanoid = AutonomousHumanoid()

    try:
        rclpy.spin(humanoid)
    except KeyboardInterrupt:
        humanoid.get_logger().info('Shutting down autonomous humanoid system...')
    finally:
        humanoid.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Scenario Implementation

### Home Assistant Robot Scenario

```python
#!/usr/bin/env python3
# home_assistant_scenario.py - Implementation of home assistant scenario

import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import PoseStamped
from action_msgs.msg import GoalStatus
from rclpy.action import ActionClient
from nav2_msgs.action import NavigateToPose
from geometry_msgs.msg import Pose, Point, Quaternion
import json
import time
from typing import Dict, List, Optional

class HomeAssistantScenario(Node):
    """
    Implementation of the home assistant robot scenario
    """
    def __init__(self):
        super().__init__('home_assistant_scenario')

        # Publishers
        self.status_pub = self.create_publisher(String, 'scenario_status', 10)
        self.response_pub = self.create_publisher(String, 'scenario_response', 10)

        # Action clients
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')

        # Scenario state
        self.scenario_state = 'idle'
        self.current_step = 0
        self.scenario_steps = [
            'navigate_to_kitchen',
            'locate_coffee',
            'grasp_coffee',
            'navigate_to_user',
            'deliver_coffee'
        ]

        # Object locations (would come from perception system in practice)
        self.object_locations = {
            'coffee': {'x': 2.5, 'y': 1.2, 'z': 0.8},
            'cup': {'x': 2.3, 'y': 1.1, 'z': 0.8},
            'user': {'x': 0.0, 'y': 0.0, 'z': 0.0}
        }

        self.get_logger().info('Home Assistant Scenario initialized')

    def execute_scenario(self, command: str = "Please bring me a cup of coffee from the kitchen"):
        """
        Execute the home assistant scenario
        """
        self.get_logger().info(f'Starting home assistant scenario: {command}')
        self.scenario_state = 'executing'
        self.current_step = 0

        try:
            # Step through each phase of the scenario
            for step in self.scenario_steps:
                self.get_logger().info(f'Executing step: {step}')

                success = self.execute_step(step)
                if not success:
                    self.get_logger().error(f'Step {step} failed')
                    self.scenario_state = 'failed'
                    self.publish_response(f'Scenario failed at step: {step}')
                    return False

                self.current_step += 1
                self.publish_status(f'Completed step {self.current_step}: {step}')

            # Scenario completed successfully
            self.scenario_state = 'completed'
            self.publish_response('Successfully brought coffee from the kitchen!')
            self.publish_status('Scenario completed successfully')
            return True

        except Exception as e:
            self.get_logger().error(f'Scenario execution error: {e}')
            self.scenario_state = 'error'
            self.publish_response(f'Scenario error: {e}')
            return False

    def execute_step(self, step: str) -> bool:
        """
        Execute a single step of the scenario
        """
        if step == 'navigate_to_kitchen':
            return self.navigate_to_kitchen()
        elif step == 'locate_coffee':
            return self.locate_coffee()
        elif step == 'grasp_coffee':
            return self.grasp_coffee()
        elif step == 'navigate_to_user':
            return self.navigate_to_user()
        elif step == 'deliver_coffee':
            return self.deliver_coffee()
        else:
            self.get_logger().error(f'Unknown step: {step}')
            return False

    def navigate_to_kitchen(self) -> bool:
        """
        Navigate to the kitchen area
        """
        try:
            # Define kitchen location (in practice, this would come from map)
            kitchen_pose = PoseStamped()
            kitchen_pose.header.frame_id = 'map'
            kitchen_pose.header.stamp = self.get_clock().now().to_msg()

            kitchen_pose.pose.position.x = 2.0
            kitchen_pose.pose.position.y = 1.0
            kitchen_pose.pose.position.z = 0.0
            kitchen_pose.pose.orientation.w = 1.0  # No rotation

            # Execute navigation
            return self.execute_navigation_goal(kitchen_pose)

        except Exception as e:
            self.get_logger().error(f'Navigation to kitchen failed: {e}')
            return False

    def locate_coffee(self) -> bool:
        """
        Locate coffee using perception system
        """
        # In practice, this would call the perception system
        # For this example, we'll use predefined location
        coffee_location = self.object_locations['coffee']

        self.get_logger().info(f'Located coffee at: {coffee_location}')

        # Simulate perception processing time
        time.sleep(1)
        return True

    def grasp_coffee(self) -> bool:
        """
        Grasp the coffee using manipulation system
        """
        # In practice, this would call manipulation action
        # For this example, we'll simulate the action
        self.get_logger().info('Grasping coffee...')

        # Simulate manipulation time
        time.sleep(2)
        return True

    def navigate_to_user(self) -> bool:
        """
        Navigate back to user location
        """
        try:
            # Get user location (in practice, this might come from detection)
            user_pose = PoseStamped()
            user_pose.header.frame_id = 'map'
            user_pose.header.stamp = self.get_clock().now().to_msg()

            user_location = self.object_locations['user']
            user_pose.pose.position.x = user_location['x']
            user_pose.pose.position.y = user_location['y']
            user_pose.pose.position.z = user_location['z']
            user_pose.pose.orientation.w = 1.0

            # Execute navigation
            return self.execute_navigation_goal(user_pose)

        except Exception as e:
            self.get_logger().error(f'Navigation to user failed: {e}')
            return False

    def deliver_coffee(self) -> bool:
        """
        Deliver coffee to user
        """
        # In practice, this would involve releasing the object
        # For this example, we'll simulate the delivery
        self.get_logger().info('Delivering coffee to user...')

        # Simulate delivery action
        time.sleep(1)
        return True

    def execute_navigation_goal(self, pose: PoseStamped) -> bool:
        """
        Execute a navigation goal using Nav2
        """
        try:
            # Wait for action server
            self.nav_client.wait_for_server()

            # Create navigation goal
            goal_msg = NavigateToPose.Goal()
            goal_msg.pose = pose

            # Send navigation goal
            future = self.nav_client.send_goal_async(goal_msg)
            rclpy.spin_until_future_complete(self, future)

            goal_handle = future.result()
            if not goal_handle.accepted:
                self.get_logger().error('Navigation goal rejected')
                return False

            # Wait for result
            result_future = goal_handle.get_result_async()
            rclpy.spin_until_future_complete(self, result_future)

            result = result_future.result().result
            self.get_logger().info(f'Navigation result: {result}')
            return True

        except Exception as e:
            self.get_logger().error(f'Navigation execution failed: {e}')
            return False

    def publish_status(self, status: str):
        """
        Publish scenario status
        """
        status_msg = String()
        status_msg.data = json.dumps({
            'scenario': 'home_assistant',
            'state': self.scenario_state,
            'current_step': self.current_step,
            'status': status,
            'timestamp': time.time()
        })
        self.status_pub.publish(status_msg)

    def publish_response(self, response: str):
        """
        Publish response to user
        """
        response_msg = String()
        response_msg.data = response
        self.response_pub.publish(response_msg)

def main(args=None):
    """
    Main function for home assistant scenario
    """
    rclpy.init(args=args)
    scenario = HomeAssistantScenario()

    # Execute the scenario automatically for demonstration
    def run_scenario():
        time.sleep(2)  # Wait for systems to initialize
        scenario.execute_scenario()

    # Start scenario in separate thread to allow ROS spinning
    import threading
    scenario_thread = threading.Thread(target=run_scenario, daemon=True)
    scenario_thread.start()

    try:
        rclpy.spin(scenario)
    except KeyboardInterrupt:
        scenario.get_logger().info('Shutting down home assistant scenario...')
    finally:
        scenario.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## System Integration and Testing

### Integration Test Script

```python
#!/usr/bin/env python3
# capstone_integration_test.py - Integration testing for capstone system

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Bool
from geometry_msgs.msg import PoseStamped
from nav_msgs.msg import Odometry
from sensor_msgs.msg import Image
from cv_bridge import CvBridge
import json
import time
import threading
from typing import Dict, List

class CapstoneIntegrationTest(Node):
    """
    Integration testing for the complete capstone system
    """
    def __init__(self):
        super().__init__('capstone_integration_test')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # Publishers for test commands
        self.test_command_pub = self.create_publisher(String, 'test_commands', 10)
        self.voice_command_pub = self.create_publisher(String, 'voice_command', 10)

        # Subscribers for system feedback
        self.system_status_sub = self.create_subscription(
            String, 'autonomous_status', self.system_status_callback, 10
        )
        self.response_sub = self.create_subscription(
            String, 'humanoid_response', self.response_callback, 10
        )
        self.odom_sub = self.create_subscription(
            Odometry, 'odom', self.odom_callback, 10
        )

        # Test state
        self.current_test = None
        self.test_results = {}
        self.system_status = {}
        self.robot_pose = None
        self.test_feedback = []

        # Test timer
        self.test_timer = self.create_timer(1.0, self.run_tests)

        self.get_logger().info('Capstone Integration Test initialized')

    def system_status_callback(self, msg):
        """
        Handle system status updates
        """
        try:
            self.system_status = json.loads(msg.data)
            self.get_logger().debug(f'System status: {self.system_status}')
        except json.JSONDecodeError:
            self.get_logger().error('Could not decode system status')

    def response_callback(self, msg):
        """
        Handle system responses
        """
        self.test_feedback.append({
            'type': 'response',
            'data': msg.data,
            'timestamp': time.time()
        })
        self.get_logger().info(f'System response: {msg.data}')

    def odom_callback(self, msg):
        """
        Handle odometry updates
        """
        self.robot_pose = msg.pose.pose

    def run_tests(self):
        """
        Run integration tests periodically
        """
        # Run different tests based on system state
        if self.system_status.get('state') == 'idle':
            self.execute_next_test()

    def execute_next_test(self):
        """
        Execute the next integration test
        """
        tests = [
            self.test_voice_command_processing,
            self.test_navigation_integration,
            self.test_perception_integration,
            self.test_system_responsiveness
        ]

        # Cycle through tests
        if not hasattr(self, 'current_test_index'):
            self.current_test_index = 0

        test_func = tests[self.current_test_index % len(tests)]
        self.current_test_index += 1

        test_name = test_func.__name__
        self.get_logger().info(f'Running test: {test_name}')

        try:
            result = test_func()
            self.log_test_result(test_name, result)
        except Exception as e:
            self.log_test_result(test_name, False, str(e))

    def test_voice_command_processing(self) -> bool:
        """
        Test voice command processing pipeline
        """
        command = "go to the kitchen"

        # Send test command
        cmd_msg = String()
        cmd_msg.data = command
        self.voice_command_pub.publish(cmd_msg)

        # Wait for response
        start_time = time.time()
        while time.time() - start_time < 10.0:  # Wait up to 10 seconds
            if any('kitchen' in feedback['data'].lower() for feedback in self.test_feedback):
                return True
            time.sleep(0.1)

        return False

    def test_navigation_integration(self) -> bool:
        """
        Test navigation system integration
        """
        # Check if navigation is available
        if not self.nav_client:
            return False

        # This would involve sending a navigation goal and checking completion
        # For this example, we'll return True if system is responsive
        return self.system_status.get('state') != 'error'

    def test_perception_integration(self) -> bool:
        """
        Test perception system integration
        """
        # Check if perception data is being received
        # This would be more complex in practice
        return self.robot_pose is not None

    def test_system_responsiveness(self) -> bool:
        """
        Test overall system responsiveness
        """
        # Check if system status is updating regularly
        if not self.system_status:
            return False

        # Check if system state is not stuck in error
        return self.system_status.get('state') != 'error'

    def log_test_result(self, test_name: str, success: bool, error: str = None):
        """
        Log test result
        """
        result = {
            'test': test_name,
            'success': success,
            'timestamp': time.time(),
            'error': error
        }

        self.test_results[test_name] = result
        self.get_logger().info(f'Test {test_name}: {"PASS" if success else "FAIL"}')

        if error:
            self.get_logger().error(f'Test {test_name} error: {error}')

    def run_comprehensive_test(self):
        """
        Run comprehensive integration test
        """
        self.get_logger().info('Starting comprehensive integration test...')

        # Define test scenarios
        scenarios = [
            {
                'name': 'Basic Navigation',
                'command': 'navigate to kitchen',
                'expected_responses': ['navigating', 'kitchen', 'completed']
            },
            {
                'name': 'Object Interaction',
                'command': 'find the cup',
                'expected_responses': ['located', 'cup', 'detected']
            }
        ]

        results = {}
        for scenario in scenarios:
            self.get_logger().info(f'Running scenario: {scenario["name"]}')

            # Clear feedback
            self.test_feedback.clear()

            # Send command
            cmd_msg = String()
            cmd_msg.data = scenario['command']
            self.voice_command_pub.publish(cmd_msg)

            # Wait for response
            time.sleep(5)  # Wait for processing

            # Check if expected responses are received
            responses = [feedback['data'] for feedback in self.test_feedback]
            success = any(
                any(expected.lower() in resp.lower() for resp in responses)
                for expected in scenario['expected_responses']
            )

            results[scenario['name']] = success
            self.get_logger().info(f'Scenario {scenario["name"]}: {"PASS" if success else "FAIL"}')

        # Overall result
        all_passed = all(results.values())
        self.get_logger().info(f'Comprehensive test: {"PASS" if all_passed else "FAIL"}')
        self.get_logger().info(f'Results: {results}')

        return all_passed

def main(args=None):
    """
    Main function for integration testing
    """
    rclpy.init(args=args)
    test_node = CapstoneIntegrationTest()

    # Run comprehensive test after initialization
    def run_comprehensive():
        time.sleep(5)  # Wait for systems to initialize
        test_node.run_comprehensive_test()

    # Start comprehensive test in separate thread
    test_thread = threading.Thread(target=run_comprehensive, daemon=True)
    test_thread.start()

    try:
        rclpy.spin(test_node)
    except KeyboardInterrupt:
        test_node.get_logger().info('Shutting down integration test...')
    finally:
        test_node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Performance Validation

### Performance Monitoring Node

```python
#!/usr/bin/env python3
# capstone_performance_monitor.py - Performance monitoring for capstone system

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Float32
from geometry_msgs.msg import PoseStamped
from sensor_msgs.msg import Image
import time
import psutil
import GPUtil
from collections import deque
import json

class CapstonePerformanceMonitor(Node):
    """
    Performance monitoring for the capstone system
    """
    def __init__(self):
        super().__init__('capstone_performance_monitor')

        # Publishers
        self.performance_pub = self.create_publisher(String, 'performance_metrics', 10)
        self.cpu_usage_pub = self.create_publisher(Float32, 'cpu_usage', 10)
        self.memory_usage_pub = self.create_publisher(Float32, 'memory_usage', 10)
        self.gpu_usage_pub = self.create_publisher(Float32, 'gpu_usage', 10)

        # Performance tracking
        self.response_times = deque(maxlen=100)
        self.start_times = {}
        self.performance_windows = {
            'response_time': deque(maxlen=50),
            'cpu_usage': deque(maxlen=50),
            'memory_usage': deque(maxlen=50),
            'gpu_usage': deque(maxlen=50)
        }

        # Performance timer
        self.perf_timer = self.create_timer(1.0, self.publish_performance)

        self.get_logger().info('Capstone Performance Monitor initialized')

    def track_response_time(self, request_id: str):
        """
        Start tracking response time for a request
        """
        self.start_times[request_id] = time.time()

    def record_response_time(self, request_id: str):
        """
        Record response time for a request
        """
        if request_id in self.start_times:
            response_time = time.time() - self.start_times[request_id]
            self.response_times.append(response_time)
            self.performance_windows['response_time'].append(response_time)
            del self.start_times[request_id]

    def get_system_metrics(self) -> Dict:
        """
        Get current system performance metrics
        """
        metrics = {
            'timestamp': time.time(),
            'cpu_percent': psutil.cpu_percent(interval=1),
            'memory_percent': psutil.virtual_memory().percent,
            'memory_available_gb': psutil.virtual_memory().available / (1024**3),
            'disk_usage_percent': psutil.disk_usage('/').percent,
            'process_count': len(psutil.pids())
        }

        # GPU metrics if available
        gpus = GPUtil.getGPUs()
        if gpus:
            gpu = gpus[0]  # Get first GPU
            metrics.update({
                'gpu_load_percent': gpu.load * 100,
                'gpu_memory_percent': gpu.memoryUtil * 100,
                'gpu_memory_used_mb': gpu.memoryUsed,
                'gpu_memory_total_mb': gpu.memoryTotal,
                'gpu_temperature_c': gpu.temperature
            })

        # Calculate performance statistics
        if self.response_times:
            metrics['avg_response_time'] = sum(self.response_times) / len(self.response_times)
            metrics['min_response_time'] = min(self.response_times)
            metrics['max_response_time'] = max(self.response_times)
            metrics['response_time_count'] = len(self.response_times)

        return metrics

    def publish_performance(self):
        """
        Publish performance metrics
        """
        metrics = self.get_system_metrics()

        # Publish detailed metrics
        metrics_msg = String()
        metrics_msg.data = json.dumps(metrics, indent=2)
        self.performance_pub.publish(metrics_msg)

        # Publish individual metrics for easy monitoring
        cpu_msg = Float32()
        cpu_msg.data = float(metrics.get('cpu_percent', 0))
        self.cpu_usage_pub.publish(cpu_msg)

        memory_msg = Float32()
        memory_msg.data = float(metrics.get('memory_percent', 0))
        self.memory_usage_pub.publish(memory_msg)

        if 'gpu_load_percent' in metrics:
            gpu_msg = Float32()
            gpu_msg.data = float(metrics['gpu_load_percent'])
            self.gpu_usage_pub.publish(gpu_msg)

        # Log warnings if thresholds are exceeded
        if metrics.get('cpu_percent', 0) > 80:
            self.get_logger().warn(f'High CPU usage: {metrics["cpu_percent"]}%')
        if metrics.get('memory_percent', 0) > 85:
            self.get_logger().warn(f'High memory usage: {metrics["memory_percent"]}%')
        if metrics.get('gpu_load_percent', 0) > 85:
            self.get_logger().warn(f'High GPU usage: {metrics["gpu_load_percent"]}%')

def main(args=None):
    """
    Main function for performance monitoring
    """
    rclpy.init(args=args)
    monitor = CapstonePerformanceMonitor()

    try:
        rclpy.spin(monitor)
    except KeyboardInterrupt:
        monitor.get_logger().info('Shutting down performance monitor...')
    finally:
        monitor.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

This implementation guide provides the complete technical foundation for the Autonomous Humanoid capstone project, including the main integration node, scenario implementations, integration testing, and performance monitoring systems.