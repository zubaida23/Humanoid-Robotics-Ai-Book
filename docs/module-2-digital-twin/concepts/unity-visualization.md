# Unity Integration for Visualization and Interaction Testing

## Overview

While Gazebo provides excellent physics simulation for humanoid robots, Unity offers advanced visualization capabilities and realistic rendering that can enhance the development and testing process. Unity integration allows for high-fidelity visual simulation, realistic lighting, and advanced graphics that complement the physics-based simulation of Gazebo.

## Unity in Robotics Context

### Complementary Roles

Unity and Gazebo serve different but complementary roles in humanoid robot development:

- **Gazebo**: Physics accuracy, sensor simulation, real-time performance
- **Unity**: Visual realism, lighting effects, advanced graphics, user interaction

### Integration Approaches

1. **Separate Visualization**: Use Unity for enhanced visualization while keeping Gazebo for physics
2. **Hybrid Simulation**: Combine both engines for optimal performance and realism
3. **Validation Tool**: Use Unity for visual validation of Gazebo simulation results

## Unity Robotics Setup

### Unity Robotics Hub

Unity provides the Robotics Hub package for robotics integration:

```
Unity Hub → Install Unity (2021.3 LTS or newer) → Add Robotics packages
```

### ROS-TCP-Connector

The ROS-TCP-Connector enables communication between Unity and ROS 2:

```csharp
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Sensor;

public class RobotController : MonoBehaviour
{
    ROSConnection ros;
    string rosIP = "127.0.0.1";
    int rosPort = 10000;

    void Start()
    {
        ros = ROSConnection.instance;
        ros.Initialize(rosIP, rosPort);
    }
}
```

### URDF-Importer

Unity's URDF-Importer can import robot models directly from URDF files:

```csharp
using Unity.Robotics.ROSTCPConnector.ROSGeometry;
using UnityEngine;

public class URDFLoader : MonoBehaviour
{
    public string urdfPath;

    void Start()
    {
        // Load URDF and create Unity representation
        var robot = URDFRobotExtensions.CreateRobot(urdfPath);
        robot.transform.SetParent(transform);
    }
}
```

## Visualization Enhancement

### Advanced Rendering

Unity provides advanced rendering features for humanoid robots:

```csharp
// Example of material setup for realistic robot appearance
public class RobotMaterialSetup : MonoBehaviour
{
    public Material robotMaterial;
    public Texture2D robotTexture;

    void Start()
    {
        // Set up realistic materials
        robotMaterial.SetTexture("_MainTex", robotTexture);
        robotMaterial.SetFloat("_Metallic", 0.7f);
        robotMaterial.SetFloat("_Smoothness", 0.8f);
    }
}
```

### Lighting and Environment

```csharp
// Dynamic lighting setup for realistic environments
public class EnvironmentLighting : MonoBehaviour
{
    public Light mainLight;
    public Gradient timeOfDayGradient;

    [Range(0, 24)] public float timeOfDay = 12f;

    void Update()
    {
        // Simulate time-of-day lighting changes
        float intensity = Mathf.Lerp(0.3f, 1.0f,
            Mathf.InverseLerp(6, 18, timeOfDay));
        mainLight.intensity = intensity;

        // Change light color based on time
        float colorFactor = Mathf.InverseLerp(6, 18, timeOfDay);
        Color lightColor = Color.Lerp(Color.blue, Color.white, colorFactor);
        mainLight.color = lightColor;
    }
}
```

## Humanoid-Specific Unity Features

### Animation and Locomotion

Unity's animation system can be used to visualize humanoid movements:

```csharp
using UnityEngine;
using UnityEngine.Animations;

public class HumanoidAnimator : MonoBehaviour
{
    Animator animator;
    public HumanoidJointController jointController;

    void Start()
    {
        animator = GetComponent<Animator>();
        jointController = new HumanoidJointController();
    }

    void Update()
    {
        // Update animation based on joint positions from ROS
        UpdateJointPositions();
    }

    void UpdateJointPositions()
    {
        // Map ROS joint states to Unity animation
        var jointStates = jointController.GetJointStates();

        foreach (var joint in jointStates)
        {
            Transform jointTransform = FindJointByName(joint.name);
            if (jointTransform != null)
            {
                jointTransform.localRotation =
                    Quaternion.Euler(0, 0, joint.position);
            }
        }
    }
}
```

### Physics Integration

While Unity has its own physics engine, for humanoid robots, it's often better to keep physics in Gazebo:

```csharp
// Unity primarily for visualization, physics from Gazebo
public class VisualizationOnlyRobot : MonoBehaviour
{
    // This robot only visualizes data from Gazebo
    // Physics is handled by Gazebo and sent via ROS
    public void UpdateRobotPose(Vector3 position, Quaternion rotation)
    {
        transform.position = position;
        transform.rotation = rotation;
    }

    public void UpdateJointPositions(Dictionary<string, float> jointPositions)
    {
        foreach (var joint in jointPositions)
        {
            Transform jointTransform = FindJointByName(joint.Key);
            if (jointTransform != null)
            {
                // Update joint visualization only
                jointTransform.localRotation =
                    Quaternion.Euler(0, 0, joint.Value);
            }
        }
    }
}
```

## Unity-ROS Communication Patterns

### Publisher-Subscriber Integration

```csharp
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Sensor;
using RosMessageTypes.Geometry;

public class UnitySensorPublisher : MonoBehaviour
{
    ROSConnection ros;

    void Start()
    {
        ros = ROSConnection.instance;
    }

    void Update()
    {
        // Publish camera feed from Unity
        if (Time.frameCount % 30 == 0) // Every 30 frames
        {
            PublishCameraFeed();
        }
    }

    void PublishCameraFeed()
    {
        // Capture from Unity camera and publish as sensor_msgs/Image
        Texture2D image = CaptureCameraImage();

        ImageMsg rosImage = new ImageMsg
        {
            header = new std_msgs.HeaderMsg(),
            height = (uint)image.height,
            width = (uint)image.width,
            encoding = "rgb8",
            is_bigendian = 0,
            step = (uint)(image.width * 3), // 3 bytes per pixel for RGB
            data = image.GetRawTextureData<byte>()
        };

        ros.Publish("unity_camera/image_raw", rosImage);
    }

    Texture2D CaptureCameraImage()
    {
        // Capture current view from Unity camera
        Camera unityCamera = GetComponent<Camera>();
        RenderTexture currentRT = RenderTexture.active;
        RenderTexture.active = unityCamera.targetTexture;

        Texture2D image = new Texture2D(unityCamera.targetTexture.width,
                                       unityCamera.targetTexture.height);
        image.ReadPixels(new Rect(0, 0, unityCamera.targetTexture.width,
                                 unityCamera.targetTexture.height), 0, 0);
        image.Apply();

        RenderTexture.active = currentRT;
        return image;
    }
}
```

### Service Integration

```csharp
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Std;

public class UnityServiceServer : MonoBehaviour
{
    ROSConnection ros;

    void Start()
    {
        ros = ROSConnection.instance;
        ros.Subscribe<ServiceRequestMsg>("unity_service_request", OnServiceRequest);
    }

    void OnServiceRequest(ServiceRequestMsg request)
    {
        // Process service request from ROS
        ServiceResponseMsg response = ProcessRequest(request);
        ros.Publish("unity_service_response", response);
    }

    ServiceResponseMsg ProcessRequest(ServiceRequestMsg request)
    {
        // Process the request and return response
        ServiceResponseMsg response = new ServiceResponseMsg();
        response.success = true;
        response.message = "Request processed in Unity";
        return response;
    }
}
```

## Advanced Visualization Features

### Point Cloud Visualization

```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Sensor;

public class PointCloudVisualizer : MonoBehaviour
{
    public GameObject pointPrefab;
    private GameObject[] pointObjects;

    void Start()
    {
        ros = ROSConnection.instance;
        ros.Subscribe<PointCloud2Msg>("unity_pointcloud", OnPointCloudReceived);
    }

    void OnPointCloudReceived(PointCloud2Msg pointCloud)
    {
        // Clear previous points
        if (pointObjects != null)
        {
            foreach (GameObject point in pointObjects)
            {
                if (point != null)
                    DestroyImmediate(point);
            }
        }

        // Create new points from point cloud data
        pointObjects = new GameObject[pointCloud.width * pointCloud.height];

        for (int i = 0; i < pointCloud.width * pointCloud.height; i++)
        {
            // Extract point data (simplified)
            Vector3 position = ExtractPointAt(pointCloud, i);
            pointObjects[i] = Instantiate(pointPrefab, position, Quaternion.identity);
        }
    }

    Vector3 ExtractPointAt(PointCloud2Msg cloud, int index)
    {
        // Extract position from binary data
        // This is a simplified example - real implementation would parse the binary data
        return new Vector3(Random.Range(-10f, 10f),
                          Random.Range(-10f, 10f),
                          Random.Range(-10f, 10f));
    }
}
```

### AR/VR Integration

```csharp
#if UNITY_EDITOR || UNITY_STANDALONE
using UnityEngine.XR;
#endif

public class ARVRSupport : MonoBehaviour
{
    public GameObject robotModel;

    void Start()
    {
        SetupXR();
    }

    void SetupXR()
    {
#if UNITY_EDITOR || UNITY_STANDALONE
        // Initialize XR if available
        List<string> requestedDevices = new List<string>();

        if (XRSettings.isDeviceActive)
        {
            // Configure for AR/VR interaction with robot
            ConfigureXRInteraction();
        }
#endif
    }

    void ConfigureXRInteraction()
    {
        // Set up interaction with humanoid robot in XR
        // This enables immersive robot programming and monitoring
    }
}
```

## Performance Optimization

### Level of Detail (LOD)

```csharp
using UnityEngine;

public class RobotLODController : MonoBehaviour
{
    public LODGroup lodGroup;
    public Transform viewerTransform;

    void Start()
    {
        lodGroup = GetComponent<LODGroup>();
    }

    void Update()
    {
        // Adjust detail based on distance to viewer
        float distance = Vector3.Distance(transform.position,
                                        viewerTransform.position);

        if (distance > 10f)
        {
            // Use lower detail for distant robots
            lodGroup.ForceLOD(1);
        }
        else
        {
            // Use higher detail for close robots
            lodGroup.ForceLOD(0);
        }
    }
}
```

### Occlusion Culling

```csharp
// Configure occlusion culling for large environments
public class EnvironmentOcclusion : MonoBehaviour
{
    void Start()
    {
        // Unity's occlusion culling can improve performance
        // in large environments with many objects
        StaticOcclusionCulling.Compute();
    }
}
```

## Best Practices for Unity Integration

### 1. Separation of Concerns
- Keep physics simulation in Gazebo
- Use Unity primarily for visualization
- Maintain clear data flow between systems

### 2. Performance Management
- Optimize Unity scenes for real-time performance
- Use appropriate LOD settings for robot models
- Limit complex visual effects during simulation

### 3. Data Synchronization
- Ensure Unity visualization stays synchronized with Gazebo physics
- Handle network latency in ROS-Unity communication
- Implement proper error handling for connection failures

### 4. Validation and Testing
- Compare Unity visualization with Gazebo physics output
- Validate that visual elements accurately represent physical states
- Test under various lighting and environmental conditions

## Troubleshooting Common Issues

### Connection Problems
- Verify ROS-TCP-Connector is properly configured
- Check network connectivity between Unity and ROS
- Ensure correct IP addresses and ports are used

### Performance Issues
- Monitor Unity frame rate during simulation
- Optimize robot models and environments
- Consider using lower-fidelity models for real-time simulation

### Synchronization Problems
- Implement proper timestamp handling
- Account for network latency in visualization
- Use interpolation for smooth visual updates

## Learning Objectives Achieved

After understanding this concept, you should be able to:
- Set up Unity for robotics visualization using the Robotics Hub
- Configure ROS-Unity communication using TCP connectors
- Implement advanced visualization features for humanoid robots
- Understand the complementary roles of Unity and Gazebo
- Apply performance optimization techniques for real-time simulation

**Difficulty**: Advanced