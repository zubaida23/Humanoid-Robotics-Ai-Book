# Tutorial: Creating Synthetic Datasets for Humanoid Robot Perception

## Overview

This tutorial guides you through creating synthetic datasets for humanoid robot perception systems using NVIDIA Isaac Sim. Synthetic datasets are crucial for training perception models in a safe, cost-effective, and scalable manner before deploying them on real robots. You'll learn to generate diverse, photorealistic data with perfect annotations for tasks like object detection, segmentation, and pose estimation.

## Prerequisites

Before starting this tutorial, ensure you have:
- Completed the Isaac Sim installation and setup tutorial
- NVIDIA GPU with CUDA support (RTX 3080 or equivalent recommended)
- Isaac Sim properly installed and configured
- Basic familiarity with Python and ROS 2
- Understanding of computer vision concepts

## Learning Objectives

By the end of this tutorial, you will be able to:
- Set up Isaac Sim for synthetic dataset generation
- Configure diverse environments and lighting conditions
- Generate photorealistic images with depth and segmentation data
- Create accurate annotations for perception tasks
- Implement domain randomization techniques
- Validate synthetic dataset quality
- Export datasets in standard formats for training

## Setting Up the Synthetic Data Generation Environment

### 1. Initialize Isaac Sim Environment

First, let's set up the basic environment for synthetic data generation:

```python
# data_generation_setup.py
import omni
from omni.isaac.core import World
from omni.isaac.core.utils.stage import add_reference_to_stage
from omni.isaac.core.utils.nucleus import get_assets_root_path
from omni.isaac.core.utils.prims import create_prim
from omni.isaac.synthetic_utils import SyntheticDataHelper
import numpy as np
import os

class SyntheticDatasetGenerator:
    def __init__(self, output_dir="/path/to/synthetic/dataset"):
        self.output_dir = output_dir
        self.world = World(stage_units_in_meters=1.0)
        self.data_count = 0

        # Create output directories
        os.makedirs(os.path.join(output_dir, "images"), exist_ok=True)
        os.makedirs(os.path.join(output_dir, "labels"), exist_ok=True)
        os.makedirs(os.path.join(output_dir, "depth"), exist_ok=True)
        os.makedirs(os.path.join(output_dir, "segmentation"), exist_ok=True)
        os.makedirs(os.path.join(output_dir, "poses"), exist_ok=True)

    def setup_environment(self):
        """Set up the basic environment for data generation."""
        assets_root_path = get_assets_root_path()

        # Add a simple room environment
        room_path = assets_root_path + "/Isaac/Environments/Simple_Rooms/simple_room.usd"
        add_reference_to_stage(usd_path=room_path, prim_path="/World/Room")

        # Add a ground plane
        ground_path = assets_root_path + "/Isaac/Environments/Blocks/ground_plane.usd"
        add_reference_to_stage(usd_path=ground_path, prim_path="/World/Ground")

        # Add a humanoid robot for scale reference
        humanoid_path = assets_root_path + "/Isaac/Robots/Humanoid/humanoid_instanceable.usd"
        add_reference_to_stage(usd_path=humanoid_path, prim_path="/World/Humanoid")

        print("Environment setup completed.")

    def setup_camera_system(self):
        """Set up camera system for data capture."""
        # Create a camera prim
        camera_path = "/World/Camera"
        create_prim(
            prim_path=camera_path,
            prim_type="Camera",
            position=np.array([2.0, 0.0, 1.5]),  # Position above the scene
            orientation=np.array([0.0, 0.0, 0.0, 1.0])  # Default orientation
        )

        # Configure camera properties
        from pxr import UsdGeom
        stage = omni.usd.get_context().get_stage()
        camera_prim = stage.GetPrimAtPath(camera_path)
        camera_api = UsdGeom.CameraAPI.Apply(camera_prim)

        # Set camera focal length and resolution
        camera_api.GetFocalLengthAttr().Set(24.0)  # 24mm focal length
        camera_api.GetHorizontalApertureAttr().Set(36.0)
        camera_api.GetVerticalApertureAttr().Set(20.25)  # 16:9 aspect ratio

        print("Camera system configured.")
```

### 2. Configure Domain Randomization

Domain randomization is essential for creating diverse and robust synthetic datasets:

```python
class DomainRandomizer:
    def __init__(self):
        self.lighting_config = {
            'intensity_range': (100, 10000),
            'color_temperature_range': (3000, 8000),
            'direction_range': (-np.pi, np.pi)
        }
        self.material_config = {
            'albedo_range': (0.1, 1.0),
            'roughness_range': (0.0, 1.0),
            'metallic_range': (0.0, 1.0)
        }
        self.object_config = {
            'scale_range': (0.8, 1.2),
            'position_range': (-2.0, 2.0),
            'rotation_range': (0, 2*np.pi)
        }

    def randomize_lighting(self):
        """Randomize lighting conditions."""
        # Create a random light
        light_path = f"/World/Light_{np.random.randint(0, 1000)}"

        intensity = np.random.uniform(*self.lighting_config['intensity_range'])
        color_temp = np.random.uniform(*self.lighting_config['color_temperature_range'])

        # Convert color temperature to RGB (simplified)
        rgb_color = self.color_temperature_to_rgb(color_temp)

        create_prim(
            prim_path=light_path,
            prim_type="DistantLight",
            position=np.array([
                np.random.uniform(-5, 5),
                np.random.uniform(-5, 5),
                np.random.uniform(5, 10)
            ])
        )

        # Set light properties
        stage = omni.usd.get_context().get_stage()
        light_prim = stage.GetPrimAtPath(light_path)
        from pxr import UsdLux

        light_api = UsdLux.DistantLightAPI(light_prim)
        light_api.CreateIntensityAttr(intensity)
        light_api.CreateColorAttr(rgb_color)

        return light_path

    def color_temperature_to_rgb(self, color_temp):
        """Convert color temperature to RGB values."""
        temp = color_temp / 100
        if temp <= 66:
            red = 255
            green = temp
            green = 99.4708025861 * np.log(green) - 161.1195681661
        else:
            red = temp - 60
            red = 329.698727446 * (red ** -0.1332047592)
            green = temp - 60
            green = 288.1221695283 * (green ** -0.0755148492)

        if temp >= 66:
            blue = 255
        elif temp <= 19:
            blue = 0
        else:
            blue = temp - 10
            blue = 138.5177312231 * np.log(blue) - 305.0447927307

        return np.array([max(0, min(255, red))/255,
                         max(0, min(255, green))/255,
                         max(0, min(255, blue))/255])

    def randomize_materials(self, prim_path):
        """Randomize materials for a given prim."""
        # This would involve setting up random materials
        # For simplicity, we'll just note the concept here
        pass

    def randomize_object_placement(self, object_paths):
        """Randomize placement of objects in the scene."""
        randomized_positions = []

        for obj_path in object_paths:
            new_position = np.array([
                np.random.uniform(*self.object_config['position_range']),
                np.random.uniform(*self.object_config['position_range']),
                np.random.uniform(0.1, 2.0)  # Height above ground
            ])

            new_rotation = np.array([
                0, 0, np.random.uniform(*self.object_config['rotation_range']), 1.0
            ])

            # Apply transformations
            from omni.isaac.core.utils.transforms import set_local_pose
            set_local_pose(obj_path, new_position, new_rotation)

            randomized_positions.append(new_position)

        return randomized_positions
```

## Creating Diverse Scene Environments

### 3. Generate Multiple Environment Types

```python
class EnvironmentGenerator:
    def __init__(self, assets_root_path):
        self.assets_root_path = assets_root_path
        self.environment_types = [
            "simple_room",
            "kitchen",
            "living_room",
            "office",
            "outdoor"
        ]

    def generate_environment(self, env_type):
        """Generate a specific type of environment."""
        if env_type == "simple_room":
            return self.create_simple_room()
        elif env_type == "kitchen":
            return self.create_kitchen()
        elif env_type == "living_room":
            return self.create_living_room()
        elif env_type == "office":
            return self.create_office()
        elif env_type == "outdoor":
            return self.create_outdoor()
        else:
            return self.create_simple_room()  # Default

    def create_simple_room(self):
        """Create a simple room environment."""
        room_path = self.assets_root_path + "/Isaac/Environments/Simple_Rooms/simple_room.usd"
        add_reference_to_stage(usd_path=room_path, prim_path="/World/Environment")
        return "/World/Environment"

    def create_kitchen(self):
        """Create a kitchen environment."""
        kitchen_path = self.assets_root_path + "/Isaac/Environments/Simple_Rooms/simple_kitchen.usd"
        add_reference_to_stage(usd_path=kitchen_path, prim_path="/World/Environment")
        return "/World/Environment"

    def create_living_room(self):
        """Create a living room environment."""
        living_room_path = self.assets_root_path + "/Isaac/Environments/Simple_Rooms/simple_living_room.usd"
        add_reference_to_stage(usd_path=living_room_path, prim_path="/World/Environment")
        return "/World/Environment"

    def create_office(self):
        """Create an office environment."""
        office_path = self.assets_root_path + "/Isaac/Environments/Simple_Rooms/simple_office.usd"
        add_reference_to_stage(usd_path=office_path, prim_path="/World/Environment")
        return "/World/Environment"

    def create_outdoor(self):
        """Create an outdoor environment."""
        # Use a simple outdoor scene
        ground_path = self.assets_root_path + "/Isaac/Environments/Blocks/ground_plane.usd"
        add_reference_to_stage(usd_path=ground_path, prim_path="/World/Ground")

        # Add some outdoor elements
        sky_path = self.assets_root_path + "/Isaac/Environments/Sky/sky.usda"
        add_reference_to_stage(usd_path=sky_path, prim_path="/World/Sky")

        return "/World/Environment"

class ObjectPlacer:
    def __init__(self, assets_root_path):
        self.assets_root_path = assets_root_path
        self.common_objects = [
            "ball",
            "cube",
            "cylinder",
            "cone",
            "torus"
        ]

    def place_random_objects(self, count=5):
        """Place random objects in the scene."""
        placed_objects = []

        for i in range(count):
            # Randomly select object type
            obj_type = np.random.choice(self.common_objects)

            # Create object
            obj_path = f"/World/Object_{i}"

            if obj_type == "ball":
                add_reference_to_stage(
                    usd_path=self.assets_root_path + "/Isaac/Props/KIT/wood_cube.usd",
                    prim_path=obj_path
                )
            elif obj_type == "cube":
                add_reference_to_stage(
                    usd_path=self.assets_root_path + "/Isaac/Props/KIT/wood_cube.usd",
                    prim_path=obj_path
                )
            elif obj_type == "cylinder":
                add_reference_to_stage(
                    usd_path=self.assets_root_path + "/Isaac/Props/KIT/wood_cube.usd",  # Using cube as placeholder
                    prim_path=obj_path
                )
            # Add more object types as needed

            # Randomize position
            position = np.array([
                np.random.uniform(-3, 3),
                np.random.uniform(-3, 3),
                np.random.uniform(0.1, 1.0)
            ])

            from omni.isaac.core.utils.transforms import set_local_pose
            set_local_pose(obj_path, position, np.array([0, 0, 0, 1]))

            placed_objects.append(obj_path)

        return placed_objects
```

## Capturing and Annotating Data

### 4. Implement Data Capture System

```python
import cv2
from PIL import Image
import json

class DataCaptureSystem:
    def __init__(self, world, output_dir):
        self.world = world
        self.output_dir = output_dir
        self.camera = None
        self.synthetic_data_helper = None

    def setup_sensors(self):
        """Setup RGB, depth, and segmentation sensors."""
        # Setup RGB camera
        from omni.isaac.sensor import Camera

        self.camera = Camera(
            prim_path="/World/Camera",
            frequency=30,  # 30 Hz
            resolution=(640, 480),
            position=np.array([2.0, 0.0, 1.5]),
            orientation=np.array([0.0, 0.0, 0.0, 1.0])
        )

        # Initialize synthetic data helper for segmentation
        self.synthetic_data_helper = SyntheticDataHelper()

        print("Sensors configured.")

    def capture_data_sample(self, sample_id):
        """Capture a complete data sample with all modalities."""
        # Step the world to update sensor data
        self.world.step(render=True)

        # Capture RGB image
        rgb_image = self.camera.get_rgb()

        # Capture depth image
        depth_image = self.camera.get_depth()

        # Capture segmentation (if available)
        try:
            segmentation = self.get_semantic_segmentation()
        except:
            segmentation = np.zeros_like(rgb_image[:, :, 0])  # Placeholder

        # Capture pose information
        pose_info = self.get_pose_annotations()

        # Save all data
        self.save_data_sample(sample_id, rgb_image, depth_image, segmentation, pose_info)

        return {
            'rgb': rgb_image,
            'depth': depth_image,
            'segmentation': segmentation,
            'pose': pose_info
        }

    def get_semantic_segmentation(self):
        """Get semantic segmentation data."""
        # This would use Isaac Sim's synthetic data tools
        # For now, return a placeholder
        width, height = 640, 480
        segmentation = np.random.randint(0, 10, (height, width), dtype=np.uint8)
        return segmentation

    def get_pose_annotations(self):
        """Get pose annotations for objects in the scene."""
        # This would extract pose information from the simulation
        pose_annotations = {
            'camera_pose': self.get_camera_pose(),
            'object_poses': self.get_object_poses(),
            'timestamp': self.world.current_time
        }
        return pose_annotations

    def get_camera_pose(self):
        """Get current camera pose."""
        # Get camera position and orientation
        position, orientation = self.camera.get_world_pose()
        return {
            'position': position.tolist(),
            'orientation': orientation.tolist()
        }

    def get_object_poses(self):
        """Get poses of all objects in the scene."""
        # This would iterate through all objects and get their poses
        object_poses = {}
        # Implementation would depend on the specific objects in the scene
        return object_poses

    def save_data_sample(self, sample_id, rgb_image, depth_image, segmentation, pose_info):
        """Save a complete data sample to disk."""
        # Save RGB image
        rgb_pil = Image.fromarray(rgb_image)
        rgb_path = os.path.join(self.output_dir, "images", f"rgb_{sample_id:06d}.png")
        rgb_pil.save(rgb_path)

        # Save depth image
        depth_pil = Image.fromarray((depth_image * 255).astype(np.uint8))
        depth_path = os.path.join(self.output_dir, "depth", f"depth_{sample_id:06d}.png")
        depth_pil.save(depth_path)

        # Save segmentation
        seg_pil = Image.fromarray(segmentation)
        seg_path = os.path.join(self.output_dir, "segmentation", f"seg_{sample_id:06d}.png")
        seg_pil.save(seg_path)

        # Save pose annotations
        pose_path = os.path.join(self.output_dir, "poses", f"pose_{sample_id:06d}.json")
        with open(pose_path, 'w') as f:
            json.dump(pose_info, f, indent=2)

        print(f"Saved sample {sample_id}")
```

### 5. Generate Bounding Box Annotations

```python
class BoundingBoxGenerator:
    def __init__(self, camera_intrinsics):
        self.camera_intrinsics = camera_intrinsics

    def generate_bounding_boxes(self, object_poses, image_shape):
        """Generate bounding box annotations for objects."""
        bounding_boxes = []

        for obj_id, pose in object_poses.items():
            # Project 3D bounding box to 2D image coordinates
            bbox_2d = self.project_3d_bbox_to_2d(
                pose['bbox_3d'],
                pose['position'],
                pose['orientation'],
                image_shape
            )

            if bbox_2d is not None:
                bounding_boxes.append({
                    'object_id': obj_id,
                    'class': pose['class'],
                    'bbox': bbox_2d,  # [x_min, y_min, x_max, y_max]
                    'confidence': 1.0  # Perfect confidence in simulation
                })

        return bounding_boxes

    def project_3d_bbox_to_2d(self, bbox_3d, position, orientation, image_shape):
        """Project 3D bounding box to 2D image coordinates."""
        # Convert 3D bbox corners to camera coordinates
        corners_3d = self.get_bbox_corners(bbox_3d, position, orientation)
        corners_2d = self.project_points_to_image(corners_3d, self.camera_intrinsics)

        # Get 2D bounding box from projected corners
        x_coords = [corner[0] for corner in corners_2d]
        y_coords = [corner[1] for corner in corners_2d]

        x_min, x_max = min(x_coords), max(x_coords)
        y_min, y_max = min(y_coords), max(y_coords)

        # Clip to image boundaries
        h, w = image_shape[:2]
        x_min = max(0, min(w, x_min))
        x_max = max(0, min(w, x_max))
        y_min = max(0, min(h, y_min))
        y_max = max(0, min(h, y_max))

        # Only return if bbox is within image
        if x_max > x_min and y_max > y_min:
            return [int(x_min), int(y_min), int(x_max), int(y_max)]
        else:
            return None

    def get_bbox_corners(self, bbox_3d, position, orientation):
        """Get 3D bounding box corners."""
        # bbox_3d format: [width, height, depth]
        w, h, d = bbox_3d

        # Define local corners
        local_corners = np.array([
            [-w/2, -h/2, -d/2], [w/2, -h/2, -d/2],
            [w/2, h/2, -d/2], [-w/2, h/2, -d/2],
            [-w/2, -h/2, d/2], [w/2, -h/2, d/2],
            [w/2, h/2, d/2], [-w/2, h/2, d/2]
        ])

        # Transform to world coordinates using position and orientation
        # (This is a simplified transformation - real implementation would use proper rotation)
        world_corners = local_corners + np.array(position)

        return world_corners

    def project_points_to_image(self, points_3d, intrinsics):
        """Project 3D points to 2D image coordinates."""
        # Simple pinhole camera model
        # In practice, you'd use the actual camera intrinsics
        f_x, f_y = 600, 600  # Focal lengths (approximate)
        c_x, c_y = 320, 240  # Principal point (image center for 640x480)

        points_2d = []
        for point in points_3d:
            x, y, z = point
            if z > 0:  # Only project points in front of camera
                u = f_x * (x / z) + c_x
                v = f_y * (y / z) + c_y
                points_2d.append([u, v])
            else:
                points_2d.append([0, 0])  # Invalid projection

        return points_2d
```

## Complete Data Generation Pipeline

### 6. Implement the Complete Pipeline

```python
def main():
    """Main function to run the synthetic dataset generation."""
    import argparse

    parser = argparse.ArgumentParser(description="Generate synthetic dataset for humanoid robot perception")
    parser.add_argument("--output_dir", type=str, default="/path/to/synthetic/dataset",
                       help="Output directory for generated dataset")
    parser.add_argument("--num_samples", type=int, default=1000,
                       help="Number of samples to generate")
    parser.add_argument("--env_type", type=str, default="random",
                       help="Environment type (random, simple_room, kitchen, etc.)")
    parser.add_argument("--domain_randomization", action="store_true",
                       help="Enable domain randomization")

    args = parser.parse_args()

    print("Starting synthetic dataset generation...")

    # Initialize the dataset generator
    generator = SyntheticDatasetGenerator(output_dir=args.output_dir)

    # Setup the environment
    generator.setup_environment()
    generator.setup_camera_system()

    # Setup data capture system
    capture_system = DataCaptureSystem(generator.world, args.output_dir)
    capture_system.setup_sensors()

    # Setup domain randomizer if enabled
    randomizer = DomainRandomizer() if args.domain_randomization else None

    # Setup environment generator
    assets_root_path = get_assets_root_path()
    env_generator = EnvironmentGenerator(assets_root_path)
    obj_placer = ObjectPlacer(assets_root_path)

    # Generate samples
    for sample_idx in range(args.num_samples):
        print(f"Generating sample {sample_idx + 1}/{args.num_samples}")

        # Randomize environment if enabled
        if randomizer:
            # Clear previous lights
            # Add randomized lighting
            randomizer.randomize_lighting()

            # Randomize materials (conceptual)
            # randomizer.randomize_materials()

        # Randomize environment type if specified
        if args.env_type == "random":
            env_type = np.random.choice(env_generator.environment_types)
        else:
            env_type = args.env_type

        # Create new environment
        env_generator.generate_environment(env_type)

        # Place random objects
        objects = obj_placer.place_random_objects(count=np.random.randint(3, 8))

        # Randomize object placement
        if randomizer:
            randomizer.randomize_object_placement(objects)

        # Capture data sample
        data_sample = capture_system.capture_data_sample(sample_idx)

        # Reset environment for next sample
        generator.world.reset()

        # Occasionally save progress
        if sample_idx % 100 == 0:
            print(f"Progress: {sample_idx}/{args.num_samples} samples completed")

    print(f"Dataset generation completed! Generated {args.num_samples} samples in {args.output_dir}")

    # Generate dataset info file
    generate_dataset_info(args.output_dir, args.num_samples, args.env_type, args.domain_randomization)

def generate_dataset_info(output_dir, num_samples, env_type, domain_randomization):
    """Generate dataset information file."""
    info = {
        "dataset_name": "Humanoid Robot Perception Dataset",
        "description": "Synthetic dataset generated with Isaac Sim for humanoid robot perception",
        "num_samples": num_samples,
        "environment_type": env_type,
        "domain_randomization": domain_randomization,
        "modalities": ["rgb", "depth", "segmentation", "pose"],
        "image_resolution": [640, 480],
        "date_created": "2025-01-01",  # Replace with actual date
        "generator": "Isaac Sim Synthetic Dataset Generator",
        "license": "MIT",
        "version": "1.0"
    }

    info_path = os.path.join(output_dir, "dataset_info.json")
    with open(info_path, 'w') as f:
        json.dump(info, f, indent=2)

    print(f"Dataset info saved to {info_path}")

# Run the main function if this script is executed directly
if __name__ == "__main__":
    main()
```

## Quality Validation and Dataset Analysis

### 7. Validate Generated Dataset Quality

```python
class DatasetValidator:
    def __init__(self, dataset_path):
        self.dataset_path = dataset_path
        self.stats = {}

    def validate_dataset_quality(self):
        """Validate the quality of the generated dataset."""
        print("Validating dataset quality...")

        # Check file integrity
        integrity_check = self.check_file_integrity()

        # Analyze image statistics
        image_stats = self.analyze_image_statistics()

        # Validate annotation consistency
        annotation_stats = self.validate_annotations()

        # Check for diversity
        diversity_stats = self.check_diversity()

        self.stats = {
            'integrity': integrity_check,
            'image_stats': image_stats,
            'annotation_stats': annotation_stats,
            'diversity_stats': diversity_stats
        }

        return self.stats

    def check_file_integrity(self):
        """Check if all expected files exist and are readable."""
        import os
        from PIL import Image

        image_dir = os.path.join(self.dataset_path, "images")
        depth_dir = os.path.join(self.dataset_path, "depth")
        seg_dir = os.path.join(self.dataset_path, "segmentation")
        pose_dir = os.path.join(self.dataset_path, "poses")

        # Count files in each directory
        image_files = [f for f in os.listdir(image_dir) if f.endswith('.png')]
        depth_files = [f for f in os.listdir(depth_dir) if f.endswith('.png')]
        seg_files = [f for f in os.listdir(seg_dir) if f.endswith('.png')]
        pose_files = [f for f in os.listdir(pose_dir) if f.endswith('.json')]

        # Check for completeness (all modalities exist for each sample)
        base_names = set([f.replace('rgb_', '').replace('.png', '') for f in image_files])
        depth_names = set([f.replace('depth_', '').replace('.png', '') for f in depth_files])
        seg_names = set([f.replace('seg_', '').replace('.png', '') for f in seg_files])
        pose_names = set([f.replace('pose_', '').replace('.json', '') for f in pose_files])

        complete_samples = base_names.intersection(depth_names, seg_names, pose_names)

        integrity = {
            'total_samples': len(base_names),
            'complete_samples': len(complete_samples),
            'missing_samples': len(base_names) - len(complete_samples),
            'completeness_ratio': len(complete_samples) / len(base_names) if base_names else 0
        }

        return integrity

    def analyze_image_statistics(self):
        """Analyze statistical properties of generated images."""
        import os
        from PIL import Image
        import numpy as np

        image_dir = os.path.join(self.dataset_path, "images")
        image_files = [f for f in os.listdir(image_dir) if f.endswith('.png')]

        if not image_files:
            return {}

        # Sample a few images to analyze statistics
        sample_files = image_files[:min(100, len(image_files))]  # Analyze up to 100 samples

        means = []
        stds = []
        shapes = []

        for img_file in sample_files:
            img_path = os.path.join(image_dir, img_file)
            img = np.array(Image.open(img_path))

            means.append(np.mean(img))
            stds.append(np.std(img))
            shapes.append(img.shape)

        stats = {
            'mean_intensity': np.mean(means),
            'std_intensity': np.mean(stds),
            'image_shape': shapes[0] if shapes else None,
            'num_channels': shapes[0][2] if len(shapes) > 0 and len(shapes[0]) > 2 else 1
        }

        return stats

    def validate_annotations(self):
        """Validate annotation quality and consistency."""
        import os
        import json

        pose_dir = os.path.join(self.dataset_path, "poses")
        pose_files = [f for f in os.listdir(pose_dir) if f.endswith('.json')]

        if not pose_files:
            return {}

        # Sample pose files to validate
        sample_files = pose_files[:min(50, len(pose_files))]

        valid_poses = 0
        total_poses = 0

        for pose_file in sample_files:
            pose_path = os.path.join(pose_dir, pose_file)
            try:
                with open(pose_path, 'r') as f:
                    pose_data = json.load(f)

                # Validate pose structure
                if 'camera_pose' in pose_data and 'object_poses' in pose_data:
                    valid_poses += 1
                total_poses += 1
            except:
                total_poses += 1  # Count as processed but invalid

        validation = {
            'valid_pose_files': valid_poses,
            'total_pose_files': total_poses,
            'pose_validity_ratio': valid_poses / total_poses if total_poses > 0 else 0
        }

        return validation

    def check_diversity(self):
        """Check for diversity in the generated dataset."""
        # This would involve more complex analysis of scene variations
        # For now, we'll check basic diversity metrics

        import os

        # Count different environment types if stored in filenames or separate files
        # This is a simplified check

        diversity = {
            'estimated_scene_diversity': 'Not implemented in this basic version',
            'object_diversity': 'To be implemented',
            'lighting_diversity': 'To be implemented'
        }

        return diversity

    def generate_validation_report(self):
        """Generate a comprehensive validation report."""
        if not self.stats:
            self.validate_dataset_quality()

        report = f"""
Synthetic Dataset Validation Report
==================================

Dataset Path: {self.dataset_path}

Integrity Check:
- Total samples: {self.stats['integrity']['total_samples']}
- Complete samples: {self.stats['integrity']['complete_samples']}
- Missing samples: {self.stats['integrity']['missing_samples']}
- Completeness ratio: {self.stats['integrity']['completeness_ratio']:.2%}

Image Statistics:
- Mean intensity: {self.stats['image_stats'].get('mean_intensity', 'N/A'):.2f}
- Std intensity: {self.stats['image_stats'].get('std_intensity', 'N/A'):.2f}
- Image shape: {self.stats['image_stats'].get('image_shape', 'N/A')}
- Number of channels: {self.stats['image_stats'].get('num_channels', 'N/A')}

Annotation Validation:
- Valid pose files: {self.stats['annotation_stats']['valid_pose_files']}
- Total pose files: {self.stats['annotation_stats']['total_pose_files']}
- Pose validity ratio: {self.stats['annotation_stats']['pose_validity_ratio']:.2%}

Quality Assessment:
- Overall integrity: {'PASS' if self.stats['integrity']['completeness_ratio'] > 0.95 else 'FAIL'}
- Annotation quality: {'PASS' if self.stats['annotation_stats']['pose_validity_ratio'] > 0.95 else 'FAIL'}
        """

        return report

def validate_generated_dataset(dataset_path):
    """Convenience function to validate a generated dataset."""
    validator = DatasetValidator(dataset_path)
    stats = validator.validate_dataset_quality()
    report = validator.generate_validation_report()

    print(report)

    # Save report to file
    report_path = os.path.join(dataset_path, "validation_report.txt")
    with open(report_path, 'w') as f:
        f.write(report)

    print(f"Validation report saved to {report_path}")
    return stats
```

## Running the Tutorial

### 8. Complete Example Usage

```bash
# Example commands to run the synthetic dataset generation

# Generate a basic dataset with 1000 samples
python data_generation_setup.py --output_dir ./synthetic_dataset --num_samples 1000

# Generate a dataset with domain randomization
python data_generation_setup.py --output_dir ./synthetic_dataset_dr --num_samples 2000 --domain_randomization

# Generate a dataset with specific environment type
python data_generation_setup.py --output_dir ./kitchen_dataset --num_samples 500 --env_type kitchen

# Validate the generated dataset
python -c "from data_generation_setup import validate_generated_dataset; validate_generated_dataset('./synthetic_dataset')"
```

## Converting to Standard Formats

### 9. Export to Common Dataset Formats

```python
class DatasetExporter:
    def __init__(self, source_path):
        self.source_path = source_path

    def export_to_coco_format(self, output_path):
        """Export dataset to COCO format for object detection."""
        import json
        import os

        # Create COCO format structure
        coco_format = {
            "info": {
                "description": "Synthetic Humanoid Robot Perception Dataset",
                "version": "1.0",
                "year": 2025,
                "contributor": "Isaac Sim Synthetic Dataset Generator",
                "date_created": "2025/01/01"
            },
            "licenses": [
                {"id": 1, "name": "MIT License", "url": "https://opensource.org/licenses/MIT"}
            ],
            "images": [],
            "annotations": [],
            "categories": []  # Will be populated based on object classes
        }

        # Define categories (you would populate this based on your objects)
        categories = [
            {"id": 1, "name": "ball", "supercategory": "object"},
            {"id": 2, "name": "cube", "supercategory": "object"},
            {"id": 3, "name": "cylinder", "supercategory": "object"},
            {"id": 4, "name": "cone", "supercategory": "object"},
            {"id": 5, "name": "torus", "supercategory": "object"}
        ]
        coco_format["categories"] = categories

        # Process each image
        image_dir = os.path.join(self.source_path, "images")
        pose_dir = os.path.join(self.source_path, "poses")

        image_files = [f for f in os.listdir(image_dir) if f.endswith('.png')]

        annotation_id = 1
        for idx, img_file in enumerate(sorted(image_files)):
            # Add image info
            img_info = {
                "id": idx + 1,
                "file_name": img_file,
                "width": 640,
                "height": 480,
                "date_captured": "2025-01-01",
                "license": 1,
                "coco_url": "",
                "flickr_url": ""
            }
            coco_format["images"].append(img_info)

            # Load pose annotations and convert to COCO bbox format
            pose_file = img_file.replace('rgb_', 'pose_').replace('.png', '.json')
            pose_path = os.path.join(pose_dir, pose_file)

            if os.path.exists(pose_path):
                with open(pose_path, 'r') as f:
                    pose_data = json.load(f)

                # Convert object poses to COCO annotations
                # This would require bounding box generation from 3D poses
                # For simplicity, we'll create placeholder annotations
                for obj_id, obj_pose in pose_data.get('object_poses', {}).items():
                    # Generate bounding box (this would come from your bbox generator)
                    bbox = [50, 50, 100, 100]  # Placeholder

                    annotation = {
                        "id": annotation_id,
                        "image_id": idx + 1,
                        "category_id": 1,  # Placeholder category
                        "bbox": bbox,
                        "area": bbox[2] * bbox[3],
                        "iscrowd": 0
                    }
                    coco_format["annotations"].append(annotation)
                    annotation_id += 1

        # Save COCO format dataset
        os.makedirs(output_path, exist_ok=True)
        coco_path = os.path.join(output_path, "annotations.json")
        with open(coco_path, 'w') as f:
            json.dump(coco_format, f, indent=2)

        print(f"COCO format dataset saved to {coco_path}")
        return coco_path

    def export_to_kitti_format(self, output_path):
        """Export dataset to KITTI format."""
        # Implementation for KITTI format export
        # This would create the appropriate directory structure and file formats
        pass

    def export_to_yolo_format(self, output_path):
        """Export dataset to YOLO format."""
        # Implementation for YOLO format export
        # This would create .txt annotation files alongside images
        pass
```

## Best Practices and Tips

### 10. Optimization and Best Practices

```python
class DatasetGenerationBestPractices:
    @staticmethod
    def get_best_practices():
        """Return best practices for synthetic dataset generation."""
        practices = {
            "performance_optimization": [
                "Use appropriate scene complexity for your computational resources",
                "Batch process multiple samples for efficiency",
                "Use lower resolution during development, higher for final generation",
                "Consider using Isaac Sim's multi-GPU support for faster generation"
            ],
            "quality_assurance": [
                "Always validate generated datasets before training",
                "Check for annotation accuracy and completeness",
                "Verify photorealism for sim-to-real transfer",
                "Test on a small subset before generating large datasets"
            ],
            "diversity_enhancement": [
                "Implement comprehensive domain randomization",
                "Vary lighting conditions significantly",
                "Include diverse object arrangements",
                "Add environmental variations (indoor/outdoor, different rooms)"
            ],
            "annotation_accuracy": [
                "Use Isaac Sim's built-in annotation tools when available",
                "Validate 3D to 2D projection accuracy",
                "Ensure temporal consistency for video sequences",
                "Cross-validate annotations with multiple methods"
            ]
        }
        return practices

    @staticmethod
    def performance_tips():
        """Tips for improving generation performance."""
        tips = """
        Performance Optimization Tips:

        1. Scene Complexity Management:
           - Start with simple scenes and gradually increase complexity
           - Use instancing for repeated objects
           - Optimize mesh complexity of 3D models

        2. Rendering Optimization:
           - Adjust rendering quality settings based on needs
           - Use appropriate level of detail (LOD) for objects
           - Consider using lower resolution during development

        3. Memory Management:
           - Process samples in batches rather than all at once
           - Clear unused assets between samples
           - Monitor GPU memory usage and adjust accordingly

        4. Parallel Processing:
           - Use Isaac Sim's multi-scene capabilities
           - Consider distributed generation across multiple machines
           - Implement proper synchronization for consistent results
        """
        return tips
```

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Set up Isaac Sim for synthetic dataset generation
- Implement domain randomization techniques for robust datasets
- Generate multi-modal data (RGB, depth, segmentation) with accurate annotations
- Validate the quality of generated synthetic datasets
- Export datasets in standard formats for training
- Apply best practices for efficient and effective dataset generation

**Difficulty**: Intermediate to Advanced
**Estimated Time**: 90-120 minutes