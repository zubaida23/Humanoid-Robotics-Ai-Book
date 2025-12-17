# VLA Examples: Complete Vision-Language-Action Implementations

## Overview

This section provides complete, working examples of Vision-Language-Action (VLA) systems for humanoid robots. These examples demonstrate the integration of voice processing, language understanding, vision perception, and action execution in practical scenarios.

## Example 1: Complete VLA Pipeline Implementation

### Voice-to-Action Pipeline

```python
#!/usr/bin/env python3
# complete_vla_pipeline.py - Complete end-to-end VLA pipeline

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Bool
from sensor_msgs.msg import Image, AudioData
from geometry_msgs.msg import PoseStamped
from cv_bridge import CvBridge
import whisper
import torch
import openai
import json
import numpy as np
import time
from typing import Dict, List, Optional, Any
import threading
import queue

class CompleteVLAPipeline(Node):
    """
    Complete end-to-end VLA pipeline for humanoid robots
    """
    def __init__(self):
        super().__init__('complete_vla_pipeline')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # Publishers
        self.response_pub = self.create_publisher(String, 'vla_response', 10)
        self.status_pub = self.create_publisher(String, 'vla_status', 10)
        self.action_pub = self.create_publisher(String, 'robot_action', 10)

        # Subscribers
        self.voice_sub = self.create_subscription(
            String, 'voice_command', self.voice_callback, 10
        )
        self.image_sub = self.create_subscription(
            Image, 'camera/image_raw', self.image_callback, 10
        )

        # System components
        self.voice_processor = VoiceProcessor()
        self.language_interpreter = LanguageInterpreter()
        self.vision_processor = VisionProcessor(self.bridge)
        self.action_executor = ActionExecutor()

        # State management
        self.current_state = 'idle'
        self.command_queue = queue.Queue()
        self.vision_data = None
        self.system_lock = threading.Lock()

        # Performance metrics
        self.start_time = time.time()
        self.command_count = 0

        self.get_logger().info('Complete VLA Pipeline initialized')

    def voice_callback(self, msg):
        """
        Handle incoming voice commands
        """
        with self.system_lock:
            command = msg.data
            self.get_logger().info(f'Received voice command: {command}')

            # Add command to processing queue
            self.command_queue.put({
                'type': 'voice',
                'data': command,
                'timestamp': time.time()
            })

            # Process command
            self.process_command(command)

    def image_callback(self, msg):
        """
        Handle incoming camera images for vision processing
        """
        with self.system_lock:
            self.vision_data = msg

    def process_command(self, command: str):
        """
        Process a complete voice command through the VLA pipeline
        """
        try:
            self.current_state = 'processing_language'
            self.update_status('Processing language command')

            # Step 1: Language understanding
            interpretation = self.language_interpreter.interpret(command)
            if not interpretation:
                self.publish_response('Sorry, I could not understand that command.')
                return

            self.get_logger().info(f'Command interpretation: {interpretation}')

            # Step 2: Vision context (if needed)
            vision_context = self.get_vision_context(interpretation)

            # Step 3: Action planning
            action_plan = self.plan_actions(interpretation, vision_context)
            if not action_plan:
                self.publish_response('Could not plan actions for that command.')
                return

            # Step 4: Execute actions
            self.current_state = 'executing_actions'
            self.update_status('Executing planned actions')

            success = self.action_executor.execute_plan(action_plan)

            # Step 5: Respond to user
            if success:
                response = f"I have completed the task: {command}"
                self.publish_response(response)
                self.command_count += 1
            else:
                self.publish_response('I encountered an issue while executing that command.')

            self.current_state = 'idle'
            self.update_status('Ready for next command')

        except Exception as e:
            self.get_logger().error(f'Error in VLA pipeline: {e}')
            self.publish_response('I encountered an error processing your command.')
            self.current_state = 'error'

    def get_vision_context(self, interpretation: Dict) -> Dict:
        """
        Get vision context based on command interpretation
        """
        if self.vision_data is None:
            return {}

        # Process current image for context
        image_cv = self.bridge.imgmsg_to_cv2(self.vision_data, desired_encoding='bgr8')
        vision_context = self.vision_processor.process_image(image_cv)

        return vision_context

    def plan_actions(self, interpretation: Dict, vision_context: Dict) -> List[Dict]:
        """
        Plan actions based on interpretation and vision context
        """
        action_plan = []

        action_type = interpretation.get('action_type', '')
        action = interpretation.get('action', '')
        parameters = interpretation.get('parameters', {})

        if action_type == 'navigation':
            action_plan.append({
                'action': 'navigate_to_pose',
                'parameters': parameters,
                'context': vision_context
            })

        elif action_type == 'manipulation':
            # Combine vision and action
            object_pose = vision_context.get('object_pose', parameters.get('object_pose'))
            action_plan.extend([
                {
                    'action': 'navigate_to_object',
                    'parameters': {'pose': object_pose},
                    'context': vision_context
                },
                {
                    'action': 'grasp_object',
                    'parameters': {'object_pose': object_pose},
                    'context': vision_context
                }
            ])

        elif action_type == 'information':
            # Use vision to answer questions
            action_plan.append({
                'action': 'answer_question',
                'parameters': parameters,
                'context': vision_context
            })

        return action_plan

    def publish_response(self, response: str):
        """
        Publish response to user
        """
        response_msg = String()
        response_msg.data = response
        self.response_pub.publish(response_msg)

        self.get_logger().info(f'VLA Response: {response}')

    def update_status(self, status: str):
        """
        Update system status
        """
        status_msg = String()
        status_msg.data = f'{self.current_state}: {status}'
        self.status_pub.publish(status_msg)

class VoiceProcessor:
    """
    Voice processing component of VLA pipeline
    """
    def __init__(self):
        # Initialize Whisper model
        self.model = whisper.load_model("base")
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = self.model.to(self.device)

    def transcribe_audio(self, audio_data: bytes) -> str:
        """
        Transcribe audio data to text
        """
        # This is a simplified version - in practice, you'd convert audio_data properly
        # For this example, we'll return the audio data as a placeholder
        return "dummy transcription for demonstration"

class LanguageInterpreter:
    """
    Language interpretation component of VLA pipeline
    """
    def __init__(self):
        # For this example, we'll use mock interpretation
        # In practice, you'd connect to an LLM API
        pass

    def interpret(self, command: str) -> Optional[Dict]:
        """
        Interpret natural language command
        """
        command_lower = command.lower()

        # Simple rule-based interpretation for demonstration
        if any(word in command_lower for word in ['go to', 'navigate', 'move to']):
            # Extract location if mentioned
            location = self.extract_location(command_lower)
            return {
                'action_type': 'navigation',
                'action': 'navigate_to_location',
                'parameters': {'location': location},
                'confidence': 0.9
            }

        elif any(word in command_lower for word in ['pick up', 'grasp', 'get']):
            # Extract object if mentioned
            obj = self.extract_object(command_lower)
            return {
                'action_type': 'manipulation',
                'action': 'grasp_object',
                'parameters': {'object': obj},
                'confidence': 0.8
            }

        elif any(word in command_lower for word in ['what', 'how many', 'describe']):
            return {
                'action_type': 'information',
                'action': 'answer_question',
                'parameters': {'question': command},
                'confidence': 0.95
            }

        else:
            return {
                'action_type': 'unknown',
                'action': 'unknown_command',
                'parameters': {'command': command},
                'confidence': 0.3
            }

    def extract_location(self, command: str) -> str:
        """
        Extract location from command (simplified)
        """
        locations = ['kitchen', 'living room', 'bedroom', 'office', 'bathroom']
        for loc in locations:
            if loc in command:
                return loc
        return 'kitchen'  # default

    def extract_object(self, command: str) -> str:
        """
        Extract object from command (simplified)
        """
        objects = ['cup', 'ball', 'book', 'phone', 'bottle', 'box']
        for obj in objects:
            if obj in command:
                return obj
        return 'object'  # default

class VisionProcessor:
    """
    Vision processing component of VLA pipeline
    """
    def __init__(self, bridge):
        self.bridge = bridge
        # In practice, you'd initialize computer vision models here
        # For this example, we'll use simple OpenCV operations

    def process_image(self, image) -> Dict:
        """
        Process image and extract relevant information
        """
        # Simple example: detect objects and their positions
        # In practice, you'd use YOLO, Detectron2, or similar
        height, width = image.shape[:2]

        # Mock object detection results
        objects = [
            {'name': 'cup', 'bbox': [100, 100, 200, 200], 'confidence': 0.85},
            {'name': 'book', 'bbox': [300, 150, 400, 250], 'confidence': 0.92},
            {'name': 'phone', 'bbox': [200, 300, 250, 350], 'confidence': 0.78}
        ]

        # Convert bounding boxes to world coordinates (simplified)
        vision_context = {
            'objects': objects,
            'image_dimensions': {'width': width, 'height': height},
            'object_poses': {}  # Would contain 3D poses in real implementation
        }

        return vision_context

class ActionExecutor:
    """
    Action execution component of VLA pipeline
    """
    def __init__(self):
        # In practice, you'd connect to ROS action servers here
        pass

    def execute_plan(self, action_plan: List[Dict]) -> bool:
        """
        Execute a plan of actions
        """
        success = True

        for i, action in enumerate(action_plan):
            self.get_logger().info(f'Executing action {i+1}/{len(action_plan)}: {action["action"]}')

            if not self.execute_single_action(action):
                success = False
                break

        return success

    def execute_single_action(self, action: Dict) -> bool:
        """
        Execute a single action
        """
        action_type = action['action']
        params = action['parameters']

        # Simulate action execution
        if action_type == 'navigate_to_pose':
            # In practice, send NavigateToPose action
            time.sleep(2)  # Simulate navigation time
            return True

        elif action_type == 'grasp_object':
            # In practice, send manipulation action
            time.sleep(3)  # Simulate grasping time
            return True

        elif action_type == 'answer_question':
            # In practice, process vision context to answer
            time.sleep(1)  # Simulate processing time
            return True

        else:
            # Unknown action type
            return False

    def get_logger(self):
        """
        Provide logger access (for simulation purposes)
        """
        import logging
        return logging.getLogger(__name__)

def main(args=None):
    """
    Main function for complete VLA pipeline
    """
    rclpy.init(args=args)
    vla_pipeline = CompleteVLAPipeline()

    try:
        rclpy.spin(vla_pipeline)
    except KeyboardInterrupt:
        vla_pipeline.get_logger().info('Shutting down complete VLA pipeline...')
    finally:
        vla_pipeline.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Example 2: Voice Command Processing with Context

```python
#!/usr/bin/env python3
# voice_command_processor.py - Advanced voice command processing with context

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Header
from sensor_msgs.msg import Image
from geometry_msgs.msg import PointStamped
from cv_bridge import CvBridge
import json
import time
from typing import Dict, List, Optional
from dataclasses import dataclass

@dataclass
class CommandContext:
    """
    Context for command interpretation
    """
    location: str = "unknown"
    objects_in_view: List[str] = None
    robot_state: str = "idle"
    last_command_time: float = 0.0
    user_preferences: Dict = None

class VoiceCommandProcessor(Node):
    """
    Advanced voice command processor with context awareness
    """
    def __init__(self):
        super().__init__('voice_command_processor')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # Publishers
        self.action_pub = self.create_publisher(String, 'parsed_action', 10)
        self.context_pub = self.create_publisher(String, 'command_context', 10)

        # Subscribers
        self.voice_sub = self.create_subscription(
            String, 'voice_transcript', self.voice_callback, 10
        )
        self.image_sub = self.create_subscription(
            Image, 'camera/image_raw', self.image_callback, 10
        )

        # Context management
        self.current_context = CommandContext(
            objects_in_view=[],
            user_preferences={}
        )
        self.command_history = []
        self.object_cache = {}  # Cache of detected objects

        # Context update timer
        self.context_timer = self.create_timer(5.0, self.update_context)

        self.get_logger().info('Voice Command Processor initialized')

    def voice_callback(self, msg):
        """
        Process incoming voice command with context
        """
        command = msg.data
        self.get_logger().info(f'Received command: {command}')

        # Update context with current time
        self.current_context.last_command_time = time.time()

        # Parse command with context
        parsed_command = self.parse_command_with_context(command, self.current_context)

        if parsed_command:
            # Publish parsed command
            action_msg = String()
            action_msg.data = json.dumps(parsed_command)
            self.action_pub.publish(action_msg)

            self.get_logger().info(f'Parsed command: {parsed_command}')

            # Add to history
            self.command_history.append({
                'command': command,
                'parsed': parsed_command,
                'timestamp': time.time()
            })

    def image_callback(self, msg):
        """
        Process image for context updates
        """
        try:
            cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

            # Detect objects in image (simplified)
            detected_objects = self.detect_objects_in_image(cv_image)

            # Update context
            self.current_context.objects_in_view = detected_objects

            # Update object cache
            for obj in detected_objects:
                self.object_cache[obj] = time.time()  # Cache with timestamp

        except Exception as e:
            self.get_logger().error(f'Error processing image: {e}')

    def parse_command_with_context(self, command: str, context: CommandContext) -> Optional[Dict]:
        """
        Parse command using context information
        """
        command_lower = command.lower()

        # Handle context-dependent commands
        if "that" in command_lower or "there" in command_lower:
            # Refer to objects in current view
            return self.handle_referring_expression(command, context)

        elif "previous" in command_lower or "last" in command_lower:
            # Refer to previous commands
            return self.handle_contextual_reference(command, context)

        elif "relative" in command_lower:
            # Use spatial relationships
            return self.handle_spatial_command(command, context)

        else:
            # Standard command parsing
            return self.parse_standard_command(command, context)

    def handle_referring_expression(self, command: str, context: CommandContext) -> Dict:
        """
        Handle referring expressions like "pick up that object"
        """
        # Identify the referent from context
        referent = self.identify_referent(command, context.objects_in_view)

        if referent:
            # Determine action based on command
            if any(word in command.lower() for word in ['pick', 'grasp', 'take']):
                return {
                    'action': 'grasp_object',
                    'parameters': {
                        'object_name': referent,
                        'object_pose': self.get_object_pose(referent)
                    },
                    'context': {
                        'referent': referent,
                        'command_type': 'referring_expression'
                    }
                }
            elif any(word in command.lower() for word in ['look', 'see', 'examine']):
                return {
                    'action': 'examine_object',
                    'parameters': {
                        'object_name': referent,
                        'object_pose': self.get_object_pose(referent)
                    },
                    'context': {
                        'referent': referent,
                        'command_type': 'referring_expression'
                    }
                }

        # If no referent found, ask for clarification
        return {
            'action': 'request_clarification',
            'parameters': {
                'question': f'Which object do you mean by "that" in "{command}"?',
                'available_objects': context.objects_in_view
            },
            'context': {'command_type': 'referring_expression'}
        }

    def identify_referent(self, command: str, objects_in_view: List[str]) -> Optional[str]:
        """
        Identify the referent of a referring expression
        """
        # Simple approach: look for object names in view
        for obj in objects_in_view:
            if obj.lower() in command.lower():
                return obj

        # If no exact match, return the first object as default
        if objects_in_view:
            return objects_in_view[0]

        return None

    def handle_contextual_reference(self, command: str, context: CommandContext) -> Dict:
        """
        Handle references to previous commands or states
        """
        if context.command_history:
            # Refer to the last command
            last_command = context.command_history[-1]
            if 'grasp_object' in str(last_command.get('parsed', {})):
                # Example: "put it down" after "pick up the cup"
                return {
                    'action': 'release_object',
                    'parameters': {
                        'object_name': last_command['parsed']['parameters']['object_name']
                    },
                    'context': {
                        'referenced_command': last_command['command'],
                        'command_type': 'contextual_reference'
                    }
                }

        return {
            'action': 'request_clarification',
            'parameters': {
                'question': f'I don\'t have context for "{command}". Can you be more specific?'
            },
            'context': {'command_type': 'contextual_reference'}
        }

    def handle_spatial_command(self, command: str, context: CommandContext) -> Dict:
        """
        Handle spatially referenced commands
        """
        # Extract spatial relationships
        spatial_info = self.extract_spatial_info(command, context.objects_in_view)

        return {
            'action': 'navigate_to_spatial_location',
            'parameters': spatial_info,
            'context': {
                'command_type': 'spatial_command',
                'objects_in_view': context.objects_in_view
            }
        }

    def extract_spatial_info(self, command: str, objects: List[str]) -> Dict:
        """
        Extract spatial information from command
        """
        spatial_keywords = {
            'left': ['left of', 'to the left of'],
            'right': ['right of', 'to the right of'],
            'front': ['in front of', 'ahead of'],
            'behind': ['behind', 'back of'],
            'near': ['near', 'close to', 'next to']
        }

        for relation, keywords in spatial_keywords.items():
            for keyword in keywords:
                if keyword in command.lower():
                    # Extract the reference object
                    parts = command.lower().split(keyword)
                    if len(parts) > 1:
                        reference_obj = parts[1].strip().split()[0]  # Simple extraction
                        # Find the actual object in view
                        for obj in objects:
                            if reference_obj in obj.lower():
                                return {
                                    'spatial_relation': relation,
                                    'reference_object': obj,
                                    'command': command
                                }

        return {
            'spatial_relation': 'unknown',
            'reference_object': 'unknown',
            'command': command
        }

    def parse_standard_command(self, command: str, context: CommandContext) -> Dict:
        """
        Parse a standard command without special context
        """
        command_lower = command.lower()

        if any(word in command_lower for word in ['go to', 'navigate', 'move to']):
            location = self.extract_location(command_lower)
            return {
                'action': 'navigate_to_location',
                'parameters': {'location': location},
                'context': {'command_type': 'navigation'}
            }

        elif any(word in command_lower for word in ['pick up', 'grasp', 'get', 'take']):
            obj = self.extract_object(command_lower)
            return {
                'action': 'grasp_object',
                'parameters': {'object': obj},
                'context': {'command_type': 'manipulation'}
            }

        elif any(word in command_lower for word in ['wave', 'hello', 'hi']):
            return {
                'action': 'greet_person',
                'parameters': {},
                'context': {'command_type': 'interaction'}
            }

        else:
            return {
                'action': 'unknown_command',
                'parameters': {'command': command},
                'context': {'command_type': 'unknown'}
            }

    def detect_objects_in_image(self, image) -> List[str]:
        """
        Detect objects in image (simplified)
        """
        # In practice, use a trained object detection model
        # For this example, return mock objects
        return ["cup", "book", "phone", "bottle"]

    def get_object_pose(self, object_name: str) -> Dict:
        """
        Get pose of an object (mock implementation)
        """
        # In practice, use vision system to get 3D pose
        return {
            'position': {'x': 1.0, 'y': 0.5, 'z': 0.0},
            'orientation': {'x': 0.0, 'y': 0.0, 'z': 0.0, 'w': 1.0}
        }

    def extract_location(self, command: str) -> str:
        """
        Extract location from command
        """
        locations = ['kitchen', 'living room', 'bedroom', 'office', 'dining room']
        for loc in locations:
            if loc in command:
                return loc
        return 'unknown'

    def extract_object(self, command: str) -> str:
        """
        Extract object from command
        """
        objects = ['cup', 'book', 'phone', 'bottle', 'box', 'ball']
        for obj in objects:
            if obj in command:
                return obj
        return 'object'

    def update_context(self):
        """
        Periodically update command context
        """
        # Clean up old object cache
        current_time = time.time()
        self.object_cache = {
            obj: timestamp for obj, timestamp in self.object_cache.items()
            if current_time - timestamp < 30.0  # Keep for 30 seconds
        }

        # Publish current context
        context_msg = String()
        context_msg.data = json.dumps({
            'objects_in_view': self.current_context.objects_in_view,
            'object_cache': list(self.object_cache.keys()),
            'command_history_length': len(self.command_history)
        })
        self.context_pub.publish(context_msg)

def main(args=None):
    """
    Main function for voice command processor
    """
    rclpy.init(args=args)
    processor = VoiceCommandProcessor()

    try:
        rclpy.spin(processor)
    except KeyboardInterrupt:
        processor.get_logger().info('Shutting down voice command processor...')
    finally:
        processor.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Example 3: Multimodal Perception Fusion

```python
#!/usr/bin/env python3
# multimodal_fusion.py - Multimodal perception fusion for VLA systems

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, PointCloud2, CameraInfo
from std_msgs.msg import String
from geometry_msgs.msg import PointStamped, PoseStamped
from cv_bridge import CvBridge
import numpy as np
import cv2
from typing import Dict, List, Optional, Tuple
import threading

class MultimodalFusionNode(Node):
    """
    Multimodal perception fusion node combining vision and other sensors
    """
    def __init__(self):
        super().__init__('multimodal_fusion')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # Publishers
        self.fused_perception_pub = self.create_publisher(String, 'fused_perception', 10)
        self.attention_map_pub = self.create_publisher(Image, 'attention_map', 10)

        # Subscribers
        self.image_sub = self.create_subscription(
            Image, 'camera/image_raw', self.image_callback, 10
        )
        self.depth_sub = self.create_subscription(
            Image, 'camera/depth/image_raw', self.depth_callback, 10
        )
        self.camera_info_sub = self.create_subscription(
            CameraInfo, 'camera/camera_info', self.camera_info_callback, 10
        )

        # Sensor data storage
        self.current_image = None
        self.current_depth = None
        self.camera_info = None
        self.data_lock = threading.Lock()

        # Fusion parameters
        self.confidence_threshold = 0.5
        self.spatial_threshold = 0.1  # meters

        # Object tracking
        self.tracked_objects = {}
        self.next_object_id = 0

        self.get_logger().info('Multimodal Fusion Node initialized')

    def image_callback(self, msg):
        """
        Process incoming RGB image
        """
        with self.data_lock:
            try:
                self.current_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')
            except Exception as e:
                self.get_logger().error(f'Error converting image: {e}')

    def depth_callback(self, msg):
        """
        Process incoming depth image
        """
        with self.data_lock:
            try:
                self.current_depth = self.bridge.imgmsg_to_cv2(msg, desired_encoding='32FC1')
            except Exception as e:
                self.get_logger().error(f'Error converting depth: {e}')

    def camera_info_callback(self, msg):
        """
        Process camera information
        """
        with self.data_lock:
            self.camera_info = msg

    def fuse_multimodal_data(self) -> Optional[Dict]:
        """
        Fuse RGB, depth, and other sensor data
        """
        with self.data_lock:
            if self.current_image is None or self.current_depth is None:
                return None

            # Create copy to avoid modification during sensor callbacks
            image = self.current_image.copy()
            depth = self.current_depth.copy()
            camera_info = self.camera_info

        # Perform multimodal fusion
        fused_result = {
            'timestamp': time.time(),
            'objects': [],
            'spatial_map': {},
            'attention_regions': [],
            'confidence_map': {}
        }

        # Step 1: Process RGB image for object detection
        rgb_objects = self.detect_objects_rgb(image)

        # Step 2: Process depth image for spatial information
        depth_info = self.extract_depth_information(depth)

        # Step 3: Fuse RGB and depth information
        fused_objects = self.fuse_rgb_depth(rgb_objects, depth_info, camera_info)

        # Step 4: Apply spatial reasoning
        spatially_aware_objects = self.apply_spatial_reasoning(fused_objects)

        fused_result['objects'] = spatially_aware_objects
        fused_result['spatial_map'] = self.create_spatial_map(spatially_aware_objects)

        # Step 5: Generate attention map
        attention_map = self.generate_attention_map(image, spatially_aware_objects)
        self.publish_attention_map(attention_map)

        return fused_result

    def detect_objects_rgb(self, image) -> List[Dict]:
        """
        Detect objects in RGB image (simplified implementation)
        """
        # In practice, use YOLO, Detectron2, or similar
        # For this example, we'll use simple color-based detection

        # Convert BGR to HSV for color detection
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)

        # Define color ranges for different objects
        color_ranges = {
            'red': ([0, 50, 50], [10, 255, 255]),
            'blue': ([100, 50, 50], [130, 255, 255]),
            'green': ([40, 50, 50], [80, 255, 255])
        }

        objects = []
        height, width = image.shape[:2]

        for color_name, (lower, upper) in color_ranges.items():
            # Create mask for color
            mask = cv2.inRange(hsv, np.array(lower), np.array(upper))

            # Find contours
            contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

            for contour in contours:
                area = cv2.contourArea(contour)
                if area > 500:  # Filter small contours
                    # Get bounding box
                    x, y, w, h = cv2.boundingRect(contour)

                    # Calculate center and normalize coordinates
                    center_x = x + w/2
                    center_y = y + h/2
                    norm_x = center_x / width
                    norm_y = center_y / height

                    objects.append({
                        'name': f'{color_name}_object',
                        'bbox': [x, y, x+w, y+h],
                        'center': [center_x, center_y],
                        'normalized_center': [norm_x, norm_y],
                        'confidence': min(0.9, area / 10000),  # Normalize confidence
                        'color': color_name,
                        'area': area
                    })

        return objects

    def extract_depth_information(self, depth_image) -> Dict:
        """
        Extract spatial information from depth image
        """
        height, width = depth_image.shape

        # Calculate depth statistics for different regions
        depth_regions = {}

        # Divide image into regions
        region_size = 32
        for y in range(0, height, region_size):
            for x in range(0, width, region_size):
                region_y_end = min(y + region_size, height)
                region_x_end = min(x + region_size, width)

                region_depth = depth_image[y:region_y_end, x:region_x_end]

                # Filter out invalid depth values
                valid_depths = region_depth[np.isfinite(region_depth) & (region_depth > 0)]

                if len(valid_depths) > 0:
                    region_key = f"{y//region_size}_{x//region_size}"
                    depth_regions[region_key] = {
                        'min_depth': float(np.min(valid_depths)) if len(valid_depths) > 0 else float('inf'),
                        'max_depth': float(np.max(valid_depths)) if len(valid_depths) > 0 else 0,
                        'avg_depth': float(np.mean(valid_depths)) if len(valid_depths) > 0 else 0,
                        'valid_pixels': len(valid_depths),
                        'bbox': [x, y, x+region_x_end, y+region_y_end]
                    }

        return {
            'regions': depth_regions,
            'global_min': float(np.min(depth_image[np.isfinite(depth_image)])) if np.any(np.isfinite(depth_image)) else float('inf'),
            'global_max': float(np.max(depth_image[np.isfinite(depth_image)])) if np.any(np.isfinite(depth_image)) else 0,
            'height': height,
            'width': width
        }

    def fuse_rgb_depth(self, rgb_objects: List[Dict], depth_info: Dict, camera_info: CameraInfo) -> List[Dict]:
        """
        Fuse RGB object detections with depth information
        """
        fused_objects = []

        for obj in rgb_objects:
            # Map 2D image coordinates to 3D space using depth
            center_x, center_y = int(obj['center'][0]), int(obj['center'][1])

            if center_y < depth_info['height'] and center_x < depth_info['width']:
                depth_at_center = depth_info['regions'].get(
                    f"{center_y//32}_{center_x//32}", {}
                ).get('avg_depth', float('inf'))

                # Create 3D position (simplified - in practice, use camera intrinsics)
                if np.isfinite(depth_at_center) and depth_at_center > 0:
                    # Convert 2D image coordinates + depth to 3D world coordinates
                    # This is a simplified approximation
                    x_3d = (center_x - camera_info.k[2]) * depth_at_center / camera_info.k[0]  # cx, fx
                    y_3d = (center_y - camera_info.k[5]) * depth_at_center / camera_info.k[4]  # cy, fy
                    z_3d = depth_at_center

                    obj['position_3d'] = [float(x_3d), float(y_3d), float(z_3d)]
                    obj['distance'] = float(depth_at_center)
                else:
                    obj['position_3d'] = [0.0, 0.0, 0.0]
                    obj['distance'] = float('inf')

            fused_objects.append(obj)

        return fused_objects

    def apply_spatial_reasoning(self, objects: List[Dict]) -> List[Dict]:
        """
        Apply spatial reasoning to objects
        """
        # Add spatial relationships between objects
        for i, obj1 in enumerate(objects):
            obj1['spatial_relationships'] = []
            for j, obj2 in enumerate(objects):
                if i != j:
                    # Calculate spatial relationship
                    pos1 = obj1.get('position_3d', [0, 0, 0])
                    pos2 = obj2.get('position_3d', [0, 0, 0])

                    # Calculate distance and direction
                    diff = [pos2[k] - pos1[k] for k in range(3)]
                    distance = np.sqrt(sum(d**2 for d in diff))

                    # Determine spatial relationship
                    relationship = self.determine_spatial_relationship(diff, distance)
                    obj1['spatial_relationships'].append({
                        'object': obj2['name'],
                        'relationship': relationship,
                        'distance': distance,
                        'direction_vector': diff
                    })

        return objects

    def determine_spatial_relationship(self, diff: List[float], distance: float) -> str:
        """
        Determine spatial relationship based on 3D difference vector
        """
        x, y, z = diff

        # Define thresholds for different relationships
        if distance < 0.2:  # 20cm threshold
            return "very_close"
        elif distance < 0.5:  # 50cm threshold
            return "close"
        elif abs(z) > max(abs(x), abs(y)) and z > 0:
            return "above"
        elif abs(z) > max(abs(x), abs(y)) and z < 0:
            return "below"
        elif abs(x) > abs(y) and x > 0:
            return "to_the_right"
        elif abs(x) > abs(y) and x < 0:
            return "to_the_left"
        elif abs(y) > abs(x) and y > 0:
            return "in_front"
        elif abs(y) > abs(x) and y < 0:
            return "behind"
        else:
            return "nearby"

    def create_spatial_map(self, objects: List[Dict]) -> Dict:
        """
        Create spatial map of objects
        """
        spatial_map = {
            'object_positions': {},
            'spatial_layout': 'unknown',
            'reachable_objects': [],
            'obstacle_map': []
        }

        for obj in objects:
            if 'position_3d' in obj:
                pos_3d = obj['position_3d']
                spatial_map['object_positions'][obj['name']] = pos_3d

                # Check if object is reachable (simplified)
                distance = np.sqrt(sum(c**2 for c in pos_3d))
                if distance < 1.5:  # 1.5m reach threshold
                    spatial_map['reachable_objects'].append(obj['name'])

        return spatial_map

    def generate_attention_map(self, image, objects: List[Dict]) -> np.ndarray:
        """
        Generate attention map highlighting important regions
        """
        height, width = image.shape[:2]
        attention_map = np.zeros((height, width), dtype=np.float32)

        for obj in objects:
            if obj['confidence'] > self.confidence_threshold:
                x1, y1, x2, y2 = obj['bbox']
                # Add attention weight to object bounding box
                attention_map[y1:y2, x1:x2] += obj['confidence']

        # Normalize attention map
        if np.max(attention_map) > 0:
            attention_map = attention_map / np.max(attention_map)

        return attention_map

    def publish_attention_map(self, attention_map: np.ndarray):
        """
        Publish attention map as image
        """
        # Convert attention map to 8-bit for visualization
        attention_8bit = (attention_map * 255).astype(np.uint8)

        # Apply colormap for visualization
        attention_colored = cv2.applyColorMap(attention_8bit, cv2.COLORMAP_JET)

        # Convert to ROS image
        attention_msg = self.bridge.cv2_to_imgmsg(attention_colored, encoding='bgr8')
        attention_msg.header.stamp = self.get_clock().now().to_msg()
        attention_msg.header.frame_id = 'camera_link'

        self.attention_map_pub.publish(attention_msg)

def main(args=None):
    """
    Main function for multimodal fusion
    """
    rclpy.init(args=args)
    fusion_node = MultimodalFusionNode()

    # Process data periodically
    def process_data():
        while rclpy.ok():
            result = fusion_node.fuse_multimodal_data()
            if result:
                # Publish fused perception
                result_msg = String()
                result_msg.data = json.dumps(result, default=float)
                fusion_node.fused_perception_pub.publish(result_msg)

            time.sleep(0.1)  # 10Hz processing

    # Start processing thread
    processing_thread = threading.Thread(target=process_data, daemon=True)
    processing_thread.start()

    try:
        rclpy.spin(fusion_node)
    except KeyboardInterrupt:
        fusion_node.get_logger().info('Shutting down multimodal fusion node...')
    finally:
        fusion_node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

These examples provide complete implementations of VLA (Vision-Language-Action) systems for humanoid robots, including end-to-end pipelines, contextual command processing, and multimodal perception fusion. The implementations demonstrate how to integrate voice processing, language understanding, vision perception, and action execution in practical robotic applications.