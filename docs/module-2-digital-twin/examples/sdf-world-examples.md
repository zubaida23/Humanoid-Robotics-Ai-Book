# SDF World Building Examples for Humanoid Environments

This document provides complete examples of SDF (Simulation Description Format) world files specifically designed for humanoid robot simulation environments, including complex indoor and outdoor scenarios.

## Basic Indoor Environment

```xml
<?xml version="1.0" ?>
<sdf version="1.7">
  <world name="basic_indoor">
    <!-- Include standard models -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Room structure -->
    <model name="room_walls">
      <!-- Front wall -->
      <link name="front_wall">
        <pose>0 5 2.5 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>10 0.2 5</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>10 0.2 5</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>100</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>

      <!-- Back wall -->
      <link name="back_wall">
        <pose>0 -5 2.5 0 0 3.14159</pose>
        <collision name="collision">
          <geometry>
            <box><size>10 0.2 5</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>10 0.2 5</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>100</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>

      <!-- Left wall -->
      <link name="left_wall">
        <pose>-5 0 2.5 0 0 1.5708</pose>
        <collision name="collision">
          <geometry>
            <box><size>10 0.2 5</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>10 0.2 5</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>100</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>

      <!-- Right wall -->
      <link name="right_wall">
        <pose>5 0 2.5 0 0 -1.5708</pose>
        <collision name="collision">
          <geometry>
            <box><size>10 0.2 5</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>10 0.2 5</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>100</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>

      <!-- Ceiling -->
      <link name="ceiling">
        <pose>0 0 5 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>10 10 0.2</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>10 10 0.2</size></box>
          </geometry>
          <material>
            <ambient>0.9 0.9 0.9 1</ambient>
            <diffuse>0.9 0.9 0.9 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>100</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Furniture for humanoid testing -->
    <model name="test_table">
      <pose>-2 -2 0.5 0 0 0</pose>
      <link name="table_base">
        <collision name="collision">
          <geometry>
            <box><size>1.2 0.6 0.8</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>1.2 0.6 0.8</size></box>
          </geometry>
          <material>
            <ambient>0.6 0.4 0.2 1</ambient>
            <diffuse>0.6 0.4 0.2 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>20</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>
    </model>

    <model name="test_chair">
      <pose>-2.5 -2.5 0.2 0 0 0.785</pose>
      <link name="chair_base">
        <collision name="collision">
          <geometry>
            <box><size>0.4 0.4 0.4</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.4 0.4 0.4</size></box>
          </geometry>
          <material>
            <ambient>0.3 0.3 0.3 1</ambient>
            <diffuse>0.3 0.3 0.3 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>5</mass>
          <inertia><ixx>0.1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>0.1</iyy><iyz>0</iyz><izz>0.1</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Physics engine configuration -->
    <physics name="default_physics" type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
      <ode>
        <solver>
          <type>quick</type>
          <iters>10</iters>
          <sor>1.3</sor>
        </solver>
        <constraints>
          <cfm>0.0</cfm>
          <erp>0.2</erp>
        </constraints>
      </ode>
    </physics>

    <!-- Scene settings -->
    <scene>
      <ambient>0.4 0.4 0.4 1</ambient>
      <background>0.7 0.7 0.7 1</background>
      <shadows>true</shadows>
    </scene>
  </world>
</sdf>
```

## Complex Laboratory Environment

```xml
<?xml version="1.0" ?>
<sdf version="1.7">
  <world name="complex_lab">
    <!-- Include standard models -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Lab room structure -->
    <model name="lab_room">
      <!-- Floor -->
      <link name="floor">
        <pose>0 0 0 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>15 15 0.2</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>15 15 0.2</size></box>
          </geometry>
          <material>
            <ambient>0.7 0.7 0.7 1</ambient>
            <diffuse>0.7 0.7 0.7 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>1000</mass>
          <inertia><ixx>1000</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1000</iyy><iyz>0</iyz><izz>1000</izz></inertial>
        </inertial>
      </link>

      <!-- Walls -->
      <link name="wall_north">
        <pose>0 7.5 2.5 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>15 0.2 5</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>15 0.2 5</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>500</mass>
          <inertia><ixx>100</ixx><ixy>0</ixy><ixz>0</ixz><iyy>100</iyy><iyz>0</iyz><izz>100</izz></inertial>
        </inertial>
      </link>

      <link name="wall_south">
        <pose>0 -7.5 2.5 0 0 3.14159</pose>
        <collision name="collision">
          <geometry>
            <box><size>15 0.2 5</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>15 0.2 5</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>500</mass>
          <inertia><ixx>100</ixx><ixy>0</ixy><ixz>0</ixz><iyy>100</iyy><iyz>0</iyz><izz>100</izz></inertial>
        </inertial>
      </link>

      <link name="wall_east">
        <pose>7.5 0 2.5 0 0 1.5708</pose>
        <collision name="collision">
          <geometry>
            <box><size>15 0.2 5</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>15 0.2 5</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>500</mass>
          <inertia><ixx>100</ixx><ixy>0</ixy><ixz>0</ixz><iyy>100</iyy><iyz>0</iyz><izz>100</izz></inertial>
        </inertial>
      </link>

      <link name="wall_west">
        <pose>-7.5 0 2.5 0 0 -1.5708</pose>
        <collision name="collision">
          <geometry>
            <box><size>15 0.2 5</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>15 0.2 5</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>500</mass>
          <inertia><ixx>100</ixx><ixy>0</ixy><ixz>0</ixz><iyy>100</iyy><iyz>0</iyz><izz>100</izz></inertial>
        </inertial>
      </link>

      <!-- Ceiling -->
      <link name="ceiling">
        <pose>0 0 5 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>15 15 0.2</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>15 15 0.2</size></box>
          </geometry>
          <material>
            <ambient>0.9 0.9 0.9 1</ambient>
            <diffuse>0.9 0.9 0.9 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>1000</mass>
          <inertia><ixx>1000</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1000</iyy><iyz>0</iyz><izz>1000</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Lab equipment for humanoid testing -->
    <model name="lab_desk">
      <pose>-4 0 0.75 0 0 0</pose>
      <link name="desk_top">
        <collision name="collision">
          <geometry>
            <box><size>2 1 0.05</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>2 1 0.05</size></box>
          </geometry>
          <material>
            <ambient>0.4 0.4 0.4 1</ambient>
            <diffuse>0.4 0.4 0.4 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>10</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>

      <link name="desk_leg_1">
        <pose>-0.9 -0.45 0.375 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>0.1 0.1 0.75</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.1 0.1 0.75</size></box>
          </geometry>
          <material>
            <ambient>0.3 0.3 0.3 1</ambient>
            <diffuse>0.3 0.3 0.3 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>2</mass>
          <inertia><ixx>0.1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>0.1</iyy><iyz>0</iyz><izz>0.1</izz></inertial>
        </inertial>
      </link>

      <link name="desk_leg_2">
        <pose>0.9 -0.45 0.375 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>0.1 0.1 0.75</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.1 0.1 0.75</size></box>
          </geometry>
          <material>
            <ambient>0.3 0.3 0.3 1</ambient>
            <diffuse>0.3 0.3 0.3 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>2</mass>
          <inertia><ixx>0.1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>0.1</iyy><iyz>0</iyz><izz>0.1</izz></inertial>
        </inertial>
      </link>

      <link name="desk_leg_3">
        <pose>-0.9 0.45 0.375 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>0.1 0.1 0.75</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.1 0.1 0.75</size></box>
          </geometry>
          <material>
            <ambient>0.3 0.3 0.3 1</ambient>
            <diffuse>0.3 0.3 0.3 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>2</mass>
          <inertia><ixx>0.1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>0.1</iyy><iyz>0</iyz><izz>0.1</izz></inertial>
        </inertial>
      </link>

      <link name="desk_leg_4">
        <pose>0.9 0.45 0.375 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>0.1 0.1 0.75</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.1 0.1 0.75</size></box>
          </geometry>
          <material>
            <ambient>0.3 0.3 0.3 1</ambient>
            <diffuse>0.3 0.3 0.3 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>2</mass>
          <inertia><ixx>0.1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>0.1</iyy><iyz>0</iyz><izz>0.1</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Lab equipment -->
    <model name="lab_equipment_1">
      <pose>-2 2 0.5 0 0 0</pose>
      <link name="equipment_base">
        <collision name="collision">
          <geometry>
            <box><size>0.6 0.4 1.0</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.6 0.4 1.0</size></box>
          </geometry>
          <material>
            <ambient>0.2 0.6 0.8 1</ambient>
            <diffuse>0.2 0.6 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>15</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>
    </model>

    <model name="lab_equipment_2">
      <pose>2 -2 0.3 0 0 1.5708</pose>
      <link name="equipment_base">
        <collision name="collision">
          <geometry>
            <cylinder><radius>0.3</radius><length>0.6</length></cylinder>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <cylinder><radius>0.3</radius><length>0.6</length></cylinder>
          </geometry>
          <material>
            <ambient>0.8 0.2 0.2 1</ambient>
            <diffuse>0.8 0.2 0.2 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>8</mass>
          <inertia><ixx>0.5</ixx><ixy>0</ixy><ixz>0</ixz><iyy>0.5</iyy><iyz>0</iyz><izz>0.4</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Door for humanoid navigation -->
    <model name="lab_door">
      <pose>7.5 0 1.5 0 0 0</pose>
      <link name="door_frame">
        <collision name="collision">
          <geometry>
            <box><size>0.2 2.0 3.0</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.2 2.0 3.0</size></box>
          </geometry>
          <material>
            <ambient>0.5 0.3 0.1 1</ambient>
            <diffuse>0.5 0.3 0.1 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>50</mass>
          <inertia><ixx>10</ixx><ixy>0</ixy><ixz>0</ixz><iyy>10</iyy><iyz>0</iyz><izz>10</izz></inertial>
        </inertial>
      </link>

      <link name="door_panel">
        <pose>-0.1 0 0 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box><size>0.05 1.8 2.8</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.05 1.8 2.8</size></box>
          </geometry>
          <material>
            <ambient>0.6 0.6 0.6 1</ambient>
            <diffuse>0.6 0.6 0.6 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>20</mass>
          <inertia><ixx>5</ixx><ixy>0</ixy><ixz>0</ixz><iyy>5</iyy><iyz>0</iyz><izz>5</izz></inertial>
        </inertial>
      </link>

      <joint name="door_hinge" type="revolute">
        <parent>door_frame</parent>
        <child>door_panel</child>
        <axis>
          <xyz>0 1 0</xyz>
          <limit><lower>-1.57</lower><upper>0</upper></limit>
        </axis>
      </joint>
    </model>

    <!-- Physics engine configuration -->
    <physics name="lab_physics" type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
      <ode>
        <solver>
          <type>quick</type>
          <iters>10</iters>
          <sor>1.3</sor>
        </solver>
        <constraints>
          <cfm>0.0</cfm>
          <erp>0.2</erp>
          <contact_max_correcting_vel>100.0</contact_max_correcting_vel>
          <contact_surface_layer>0.001</contact_surface_layer>
        </constraints>
      </ode>
    </physics>

    <!-- Scene settings -->
    <scene>
      <ambient>0.3 0.3 0.3 1</ambient>
      <background>0.8 0.8 0.8 1</background>
      <shadows>true</shadows>
    </scene>

    <!-- Wind settings for realistic simulation -->
    <wind>
      <linear_velocity>0.1 0 0</linear_velocity>
    </wind>
  </world>
</sdf>
```

## Outdoor Urban Environment

```xml
<?xml version="1.0" ?>
<sdf version="1.7">
  <world name="urban_outdoor">
    <!-- Include standard models -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Terrain with realistic outdoor features -->
    <model name="terrain">
      <link name="ground">
        <collision name="collision">
          <geometry>
            <mesh>
              <uri>model://terrain/meshes/terrain.dae</uri>
            </mesh>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <mesh>
              <uri>model://terrain/meshes/terrain.dae</uri>
            </mesh>
          </geometry>
          <material>
            <ambient>0.4 0.5 0.3 1</ambient>
            <diffuse>0.4 0.5 0.3 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>10000</mass>
          <inertia><ixx>10000</ixx><ixy>0</ixy><ixz>0</ixz><iyy>10000</iyy><iyz>0</iyz><izz>10000</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Buildings for urban environment -->
    <model name="building_1">
      <pose>-8 6 5 0 0 0</pose>
      <link name="building_base">
        <collision name="collision">
          <geometry>
            <box><size>4 4 10</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>4 4 10</size></box>
          </geometry>
          <material>
            <ambient>0.6 0.6 0.6 1</ambient>
            <diffuse>0.6 0.6 0.6 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>1000</mass>
          <inertia><ixx>100</ixx><ixy>0</ixy><ixz>0</ixz><iyy>100</iyy><iyz>0</iyz><izz>100</izz></inertial>
        </inertial>
      </link>
    </model>

    <model name="building_2">
      <pose>8 -6 7 0 0 0</pose>
      <link name="building_base">
        <collision name="collision">
          <geometry>
            <box><size>3 3 14</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>3 3 14</size></box>
          </geometry>
          <material>
            <ambient>0.5 0.5 0.7 1</ambient>
            <diffuse>0.5 0.5 0.7 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>800</mass>
          <inertia><ixx>100</ixx><ixy>0</ixy><ixz>0</ixz><iyy>100</iyy><iyz>0</iyz><izz>100</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Street elements -->
    <model name="street_light_1">
      <pose>0 0 4 0 0 0</pose>
      <link name="pole">
        <collision name="collision">
          <geometry>
            <cylinder><radius>0.1</radius><length>4</length></cylinder>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <cylinder><radius>0.1</radius><length>4</length></cylinder>
          </geometry>
          <material>
            <ambient>0.3 0.3 0.3 1</ambient>
            <diffuse>0.3 0.3 0.3 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>10</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>0.1</izz></inertial>
        </inertial>
      </link>

      <link name="light_head">
        <pose>0 0 4.2 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <sphere><radius>0.2</radius></sphere>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <sphere><radius>0.2</radius></sphere>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>2</mass>
          <inertia><ixx>0.1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>0.1</iyy><iyz>0</iyz><izz>0.1</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Pedestrian elements for humanoid interaction testing -->
    <model name="pedestrian_1">
      <pose>-2 2 0 0 0 0</pose>
      <link name="pedestrian_body">
        <collision name="collision">
          <geometry>
            <cylinder><radius>0.2</radius><length>1.7</length></cylinder>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <cylinder><radius>0.2</radius><length>1.7</length></cylinder>
          </geometry>
          <material>
            <ambient>0.8 0.6 0.2 1</ambient>
            <diffuse>0.8 0.6 0.2 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>60</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>
    </model>

    <model name="pedestrian_2">
      <pose>3 -3 0 0 0 1.5708</pose>
      <link name="pedestrian_body">
        <collision name="collision">
          <geometry>
            <cylinder><radius>0.2</radius><length>1.7</length></cylinder>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <cylinder><radius>0.2</radius><length>1.7</length></cylinder>
          </geometry>
          <material>
            <ambient>0.2 0.8 0.6 1</ambient>
            <diffuse>0.2 0.8 0.6 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>60</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Obstacles for navigation testing -->
    <model name="obstacle_1">
      <pose>-4 -4 0.5 0 0 0</pose>
      <link name="obstacle">
        <collision name="collision">
          <geometry>
            <box><size>0.5 0.5 1.0</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>0.5 0.5 1.0</size></box>
          </geometry>
          <material>
            <ambient>0.8 0.2 0.2 1</ambient>
            <diffuse>0.8 0.2 0.2 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>20</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>
    </model>

    <model name="obstacle_2">
      <pose>5 3 0.3 0 0 0.785</pose>
      <link name="obstacle">
        <collision name="collision">
          <geometry>
            <cylinder><radius>0.4</radius><length>0.6</length></cylinder>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <cylinder><radius>0.4</radius><length>0.6</length></cylinder>
          </geometry>
          <material>
            <ambient>0.2 0.2 0.8 1</ambient>
            <diffuse>0.2 0.2 0.8 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>15</mass>
          <inertia><ixx>1</ixx><ixy>0</ixy><ixz>0</ixz><iyy>1</iyy><iyz>0</iyz><izz>1</izz></inertial>
        </inertial>
      </link>
    </model>

    <!-- Physics engine configuration -->
    <physics name="urban_physics" type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
      <ode>
        <solver>
          <type>quick</type>
          <iters>10</iters>
          <sor>1.3</sor>
        </solver>
        <constraints>
          <cfm>0.0</cfm>
          <erp>0.2</erp>
          <contact_max_correcting_vel>100.0</contact_max_correcting_vel>
          <contact_surface_layer>0.001</contact_surface_layer>
        </constraints>
      </ode>
    </physics>

    <!-- Scene settings -->
    <scene>
      <ambient>0.2 0.2 0.2 1</ambient>
      <background>0.5 0.6 0.8 1</background>
      <shadows>true</shadows>
    </scene>

    <!-- Atmospheric effects -->
    <atmosphere type="adiabatic">
      <temperature>288.15</temperature>
      <pressure>101325</pressure>
    </atmosphere>

    <!-- Wind for realistic outdoor simulation -->
    <wind>
      <linear_velocity>0.5 0.2 0</linear_velocity>
    </wind>
  </world>
</sdf>
```

## Physics Configuration Best Practices

### 1. Realistic Physics Parameters

```xml
<!-- Example of well-tuned physics parameters for humanoid simulation -->
<physics name="humanoid_optimized_physics" type="ode">
  <!-- Time step for accurate simulation -->
  <max_step_size>0.001</max_step_size>

  <!-- Real-time factor to maintain simulation speed -->
  <real_time_factor>1.0</real_time_factor>

  <!-- Update rate for physics calculations -->
  <real_time_update_rate>1000</real_time_update_rate>

  <ode>
    <solver>
      <!-- Quick solver for real-time performance -->
      <type>quick</type>
      <!-- Iterations for constraint solving -->
      <iters>100</iters>
      <!-- Successive over-relaxation parameter -->
      <sor>1.3</sor>
    </solver>

    <constraints>
      <!-- Constraint Force Mixing parameter -->
      <cfm>1e-5</cfm>
      <!-- Error Reduction Parameter -->
      <erp>0.2</erp>
      <!-- Maximum correcting velocity for contacts -->
      <contact_max_correcting_vel>100.0</contact_max_correcting_vel>
      <!-- Contact surface layer depth -->
      <contact_surface_layer>0.001</contact_surface_layer>
    </constraints>
  </ode>
</physics>
```

### 2. Performance Optimization Settings

```xml
<!-- Physics settings optimized for performance -->
<physics name="performance_physics" type="ode">
  <max_step_size>0.01</max_step_size>  <!-- Larger step for performance -->
  <real_time_factor>1.0</real_time_factor>
  <real_time_update_rate>100</real_time_update_rate>  <!-- Lower rate for performance -->

  <ode>
    <solver>
      <type>quick</type>
      <iters>20</iters>  <!-- Fewer iterations for performance -->
      <sor>1.3</sor>
    </solver>

    <constraints>
      <cfm>1e-3</cfm>  <!-- Less strict constraints for performance -->
      <erp>0.8</erp>
      <contact_max_correcting_vel>10.0</contact_max_correcting_vel>
      <contact_surface_layer>0.01</contact_surface_layer>
    </constraints>
  </ode>
</physics>
```

## World Design Guidelines

### 1. Humanoid-Specific Considerations
- Include obstacles at various heights for navigation testing
- Design spaces that challenge humanoid locomotion
- Add interactive elements for manipulation tasks
- Consider doorways, stairs, and other human-scale features

### 2. Sensor Testing Features
- Include reflective surfaces for LiDAR testing
- Add textures and patterns for camera calibration
- Create areas with varying lighting conditions
- Design spaces with different acoustic properties

### 3. Performance Optimization
- Use simple geometric shapes where detailed models aren't needed
- Limit the number of complex physics interactions
- Use static models for non-moving environment elements
- Consider level-of-detail approaches for distant objects

## Loading and Using World Files

### Command Line Usage
```bash
# Load a specific world file
gzserver /path/to/your/world.sdf

# Load with custom physics parameters
gzserver --physics-real-time-update-rate 1000 --physics-max-step-size 0.001 /path/to/your/world.sdf

# Load in headless mode
gzserver --headless-rendering /path/to/your/world.sdf
```

### Integration with ROS 2 Launch Files
```python
# In your launch file
ExecuteProcess(
    cmd=['gzserver', '--verbose',
         PathJoinSubstitution([FindPackageShare('your_pkg'), 'worlds', 'your_world.sdf'])],
    output='screen'
)
```

## Learning Objectives Achieved

This example demonstrates:
- Complete SDF world file structure and syntax
- Complex environment modeling for humanoid robots
- Physics configuration for optimal simulation
- Performance optimization techniques
- Best practices for world design

**Difficulty**: Advanced