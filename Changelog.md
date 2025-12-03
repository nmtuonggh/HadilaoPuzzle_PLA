# Changelog

Tất cả các thay đổi quan trọng của dự án sẽ được ghi lại trong file này.

## [Unreleased] - 2025-12-03

### Added
- Tạo **Steam/Smoke Shader** trong `SteamSmoke.effect` cho hiệu ứng khói nồi lẩu:
  - Hiệu ứng khói nhẹ nhàng bốc lên sử dụng procedural noise (FBM)
  - **Movement Settings**: `riseSpeed`, `swayAmount`, `swaySpeed` để điều chỉnh chuyển động khói
  - **Noise Settings**: `noiseScale`, `noiseIntensity` để điều chỉnh hình dạng khói
  - **Fade Settings**: `fadeBottom`, `fadeTop`, `edgeSoftness` để fade nhẹ nhàng
  - **Wisp Settings**: `wispCount`, `wispSpread` để tạo nhiều lớp khói mỏng
  - Sử dụng Fractal Brownian Motion (FBM) để tạo noise tự nhiên
  - Alpha blending với `globalAlpha` để điều chỉnh độ trong suốt
  - Wispy tendrils effect để tạo các sợi khói mỏng bay lên
  - Tương thích với plane vuông, cull mode: none để hiển thị 2 mặt

## [Unreleased] - 2025-12-02

### Added
- Thêm GPU Instancing support vào `UnlitAsset.effect`:
  - Checkbox **USE INSTANCING** trong Material Inspector
  - Khai báo instanced attributes: `a_matWorld0`, `a_matWorld1`, `a_matWorld2`
  - Conditional code: dùng instanced matrix khi bật, fallback về `cc_matWorld` khi tắt

- Implement SceneTextureCapturer trong `SceneTextureCapturer.ts`:
  - Quản lý capture camera **có sẵn** (không tạo camera mới)
  - **Auto resize texture**: Tự động resize theo screen size, đảm bảo aspect ratio đúng trên mọi thiết bị
  - **Auto assign**: Tự động gán texture vào water material (opaqueTexture) và capture camera
  - **Frame skip**: Capture mỗi N frame (captureInterval) để tăng performance
  - **Sync transform**: Tùy chọn sync transform với main camera
  - Runtime methods: `setEnableCapture()`, `setCaptureInterval()`, `setResolutionScale()`, `forceResizeTexture()`
  - Debug methods: `getPerformanceInfo()`, `getTextureInfo()` để kiểm tra aspect ratio matching
  - Usage: Tạo camera riêng trong scene → assign vào script → script handle resize + assign

### Fixed
- Sửa lỗi type mismatch trong `Boiling.effect` - "expected type is FLOAT3":
  - **Root cause**: `colorWater` và `colorDepth` sử dụng `type: color` (editor tạo RGBA picker) nhưng target chỉ là `.xyz` (FLOAT3)
  - **Solution**: Tách `depth` và `depthFactor` ra uniform `_depthSettings` riêng (vec2)
  - Đổi `colorWater` và `colorDepth` target thành full vec4 để nhận đầy đủ RGBA từ color picker
  - Cập nhật fragment shader sử dụng `_depthSettings.x` và `_depthSettings.y` thay vì `_colorWater.w` và `_colorDepth.w`
  - Color alpha từ color picker giờ có thể sử dụng cho mục đích khác nếu cần

## [Unreleased] - 2025-11-08

### Added
- Implement Sequential Tween System trong `TweenUtils.ts`:
  - Thêm function `sequential(tweens: TweenUtils[])` để chạy nhiều tweens theo thứ tự tuần tự
  - Tween tiếp theo chỉ bắt đầu sau khi tween trước hoàn thành
  - Sử dụng async/await pattern để chain promises từ `tween.done`
  - API tương tự `parallel()`: `.start()`, `.call()`, `.stop()`, expose `.done`
  - Callback được gọi sau khi tất cả tweens hoàn tất
  - Error handling với try/catch trong callbacks
- Update `Box.ts` để sử dụng Sequential Tween System:
  - Import `sequential` từ TweenUtils
  - Sử dụng `sequential([tween1, tween2, tween3])` trong method `animComplete()`
  - Chạy 3 tweens theo thứ tự: scale down orderNode → move up → move away with arc
  - Callback được gọi sau khi cả 3 tweens hoàn thành để destroy box và notify container

## [Unreleased] - 2025-10-22

### Added
- Tạo 13 file ScriptableObject `.sasset` mới trong `Game/ScriptableObject/` folder:
  - `Asparagus.sasset` (id: 1)
  - `Beef_Ball.sasset` (id: 2)
  - `Broccoli.sasset` (id: 3)
  - `Crab.sasset` (id: 4)
  - `Cucumber.sasset` (id: 5)
  - `Fish_Roe_Bun.sasset` (id: 6)
  - `Fried_Tofu.sasset` (id: 7)
  - `HotDog.sasset` (id: 8)
  - `Mushroom.sasset` (id: 9)
  - `Onion.sasset` (id: 10)
  - `Shrim_Meat.sasset` (id: 11)
  - `Tomato_Slice.sasset` (id: 12)
  - `a_Base_Item.sasset` (id: 13)
  - Tất cả files đều có cấu trúc tương tự `Corn.sasset` (id: 0)
  - Mỗi file có unique id tương ứng với prefab trong `Game/Prefab/PrefabItem/`
- Tạo 13 material files mới trong `ModelItem/Material/` để match với models:
  - Tạo `mat_Broccoli.mtl` với texture `Brocoli.png`
  - Tạo `mat_Button_Mushroom.mtl` với texture `Button_Mushroom.png`
  - Tạo `mat_Carrot.mtl` với texture `Carot.png`
  - Tạo `mat_Crab_Stick.mtl` với texture `Crab_Stick.png`
  - Tạo `mat_Cucumber.mtl` với texture `Cucumber.png`
  - Tạo `mat_Eggplant.mtl` với texture `Eggplant.png`
  - Tạo `mat_Fish_Roe_Bun.mtl` với texture `Fish_Roe_Bun.png`
  - Tạo `mat_KingOyster_Mushroom.mtl` với texture `KingOyster_Mushroom.png`
  - Tạo `mat_Orange_Slice.mtl` với texture `Orange.png`
  - Tạo `mat_Salmon.mtl` với texture `Salmon.png`
  - Tạo `mat_Sliced_lotus_root.mtl` với texture `Slice_Lotus_Root.png`
  - Tạo `mat_Tempura.mtl` với texture `Tempura.png`
  - Tạo `mat_Tomato_Slice.mtl` với texture `Tomato_Slice.png`
  - Tất cả materials đều sử dụng standard effect asset và đúng UUID texture mapping
  - Đảm bảo mỗi model file (.fbx) đều có material tương ứng với texture đúng
- Implement Boiling Force Throttle System trong `StablePoint.ts`:
  - Thêm property `enableBoilingThrottle` để bật/tắt giới hạn tần suất thực thi boiling force (default: true)
  - Thêm property `boilingExecutionChance` để định nghĩa xác suất thực thi mỗi frame (default: 0.007 = 0.7%)
  - Implement random probability check trong `applyBoilingForce()` để throttle execution
  - Logic: Chỉ thực thi boiling force khi Math.random() <= boilingExecutionChance
  - Tối ưu performance bằng cách giảm số lần tính toán physics force từ mỗi frame xuống 0.7%
  - Hỗ trợ disable throttle bằng cách set `enableBoilingThrottle = false`
  - Range slider [0, 1] với step 0.001 trong Inspector để dễ dàng điều chỉnh
- Convert Unity HotPot Boiling Water shader sang Cocos Creator 3.8.7 trong `Boilling2.effect`:
  - Chuyển đổi từ Unity URP HLSL sang Cocos GLSL syntax với custom vertex/fragment shaders
  - Convert properties: `_ColorWater` thành `colorWater`, `_Depth` thành `depthWater`, `_FoamWidth/Edge` thành `foamWidth/Edge`, `_NoiseTex/Bump` thành `noiseTex/Bump`
  - Thêm properties: `heightStrength` (0.15) cho displacement, `reflectionStrength` (1.0), `foamIntensity` (3.0)
  - Implement vertex shader với height displacement system: sample noise texture và modify Y position để tạo sóng
  - Implement fragment shader với 5 effect chính: noise distortion, depth color blending, normal mapping (tangent space transform), view space reflection, animated foam
  - Thêm utility functions: `PolarCoordinates()` cho circular wave pattern, `smoothstep2()` cho smooth transitions
  - Implement tangent space normal mapping với TBN matrix transform từ tangent space sang world space
  - Foam calculation dựa trên world position và time animation (simplified vì không có camera depth texture)
  - Reflection effect: transform world normal sang view space, sample noise texture với reflected UV
  - Basic lighting: dot product với fixed light direction (1,1,1)
  - Hỗ trợ cả opaque và transparent techniques với blend state tương ứng
  - UV animation với `cc_time` và `noiseControl` (speed.xy, scale.z, bump scale.w)
- Implement Hand Tween Animation System trong `TutorialController.ts`:
  - Thêm property `initialHandPosition` để lưu vị trí ban đầu của handNode
  - Thêm property `handOffset` kiểu Vec3 để định nghĩa offset tween (default: 0, 50, 0)
  - Lưu vị trí ban đầu trong `onLoad()` lifecycle với `handNode.position.clone()`
  - Implement method `tweenHandTuto()` để tween lặp vô hạn handNode
  - Logic tween: di chuyển từ initialPosition + offset về initialPosition
  - Sử dụng `tween().to().to().union().repeatForever()` để tạo animation loop
  - Duration mỗi chiều là 0.5s, tổng 1s cho 1 cycle hoàn chỉnh
  - Console.log để debug và tracking start/end positions

### Changed
- Cập nhật logic sắp xếp contain slot trong `BoxContainer.ts`:
  - Thêm phương án tính toán vị trí động cho các `ContainSlot` đang active dựa trên khoảng [-2.3, 2.3]
  - Đảm bảo phân bố đều với khoảng cách rộng hơn khi có ít node để phù hợp bố cục hộp
  - Điều chỉnh riêng trường hợp 2 slot active để tái sử dụng khoảng cách tương tự bố cục 3 slot, giữ sự cân đối
- **Optimize** Physics parameters trong `GameConfig.ts` để tạo chuyển động lềnh bệnh tự nhiên như topping trong nồi lẩu:
  - Giảm `BOILING_FORCE_MULTIPLIER` từ 30 → 8 để tạo lực nhẹ nhàng, tránh giật cục
  - Tăng `MAX_VELOCITY` từ 1 → 3 để cho phép smooth acceleration/deceleration
  - Tăng `MAX_ANGULAR_VELOCITY` từ 0.05 → 0.3 để xoay mượt mà hơn
  - Tăng `MASS` từ 10 → 20 để vật ổn định hơn, không bị văng bởi force nhỏ
  - Tăng `LINEAR_DAMPING` và `ANGULAR_DAMPING` từ 0.9 → 1.5 để tăng "ma sát nước", giảm dao động
  - Kết hợp với `boilingExecutionChance = 0.007` tạo chuyển động đung đưa tự nhiên thay vì giật từng góc
- **Optimize** `Item.onPick()` trong `Item.ts`:
  - Extract common logic thành private method `handleItemMove()` để loại bỏ code duplication
  - Chuẩn hóa thứ tự gọi `switchState()` luôn trước `addItem()` cho cả BoxSlot và ShelfSlot
  - Improve readability với early return pattern rõ ràng hơn (check `!shelfContainer` trực tiếp)
  - Giảm code từ 30 lines xuống 18 lines (~40% reduction)
  - Apply SOLID principles: Single Responsibility với `handleItemMove()` method

## [Unreleased] - 2025-10-15

### Added
- **APPLIED** Custom Frame Rate Control System trong `FloatingItem.ts`:
  - Thêm property `targetFPS` để định nghĩa FPS mong muốn cho physics update (default: 60)
  - Thêm property `useCustomFrameRate` để bật/tắt chế độ kiểm soát frame rate tùy chỉnh
  - Thêm timer logic với `lastUpdateTime` và `updateInterval` để kiểm soát tần suất update
  - Refactor hàm `update()` để hỗ trợ cả chế độ mặc định và custom frame rate
  - Thêm method `executePhysicsUpdate()` để tách riêng logic physics update
  - Thêm method `setTargetFPS()` để cập nhật FPS trong runtime
  - Thêm method `setCustomFrameRateEnabled()` để bật/tắt custom frame rate control
  - Logic: Khi `useCustomFrameRate = true`, chỉ thực thi physics khi đủ thời gian interval
  - Hỗ trợ `targetFPS = 0` để chạy mỗi frame như bình thường
  - Console.log để debug và tracking thay đổi FPS settings

- Implement ToolPot Circular Arrangement System trong `ToolPot.ts`:
  - Thêm property `radius` để định nghĩa bán kính hình tròn sắp xếp node con (default: 100)
  - Thêm property `autoArrangeOnStart` để tự động sắp xếp khi component start
  - Thêm method `arrangeChildrenInCircle()` để sắp xếp các node con active thành hình tròn
  - Thêm method `getActiveChildren()` để lọc ra các node con đang active
  - Logic tính toán vị trí: sử dụng Math.cos() và Math.sin() với angleStep = 2π/nodeCount
  - Chỉ thay đổi tọa độ X và Z, giữ nguyên Y coordinate của từng node con
  - **Logic rotation**: Tự động xoay các node con để trục Z hướng vào tâm đường tròn
  - Sử dụng Math.atan2() để tính góc Y rotation chính xác cho từng node con
  - Giữ nguyên X và Z rotation hiện tại, chỉ cập nhật Y rotation
  - Thêm method `updateRadius()` để cập nhật bán kính và sắp xếp lại
  - Thêm method `testArrangement()` để debug và verify logic hoạt động
  - Tự động console.log thông tin số lượng node được sắp xếp và bán kính sử dụng
  - Hỗ trợ customRadius parameter trong `arrangeChildrenInCircle()` để override radius tạm thời
- Implement Item Frequency Analysis System trong `BoxSpawnManager.ts`:
  - Thêm method `getMostFrequentItemInNext()` để tìm item id xuất hiện nhiều nhất trong x item tiếp theo
  - Thêm method `getItemFrequencyInNext()` để lấy thống kê tần suất của tất cả item types
  - Thêm method `testMostFrequentItem()` để debug và verify logic hoạt động
  - Sử dụng Map<number, number> để đếm tần suất xuất hiện hiệu quả
  - Return object với itemId và frequency để dễ dàng sử dụng trong game logic
- Implement Complete Box Spawn System trong `BoxSpawnManager.ts`:
  - Tạo `BoxData` interface với `itemTypeIndex`, `boxCount`, `totalItems`
  - Thêm method `calculateBoxCounts()` để tính số box từ itemCounts (3 item = 1 box)
  - Thêm method `generateBoxList()` để tạo danh sách box theo item type index
  - Thêm method `generateShuffledBoxList()` để tạo danh sách box đã xáo trộn
  - Tích hợp với `ItemFactory` và `LevelData` để lấy spawn order và item counts
  - Properties: `itemFactory`, `levelData`, `boxDataList`, `totalBoxCount`
  - Method `initializeBoxData()` để khởi tạo box configuration
- Implement Item Prediction System trong `ItemFactory.ts`:
  - Thêm getter `CurrentSpawnIndex` để access current spawn position
  - Thêm method `getNextItems()` để lấy x items tiếp theo sẽ được spawn
  - Thêm method `getItemAtPosition()` để lấy item type tại vị trí cụ thể
  - Thêm method `getSpawnOrder()` để lấy toàn bộ spawn order (copy)
  - Thêm method `previewNextItems()` để preview chi tiết items với metadata
  - Thêm method `logNextItems()` để debug và log thông tin items tiếp theo
- Implement Simple Item Reading System trong `BoxSpawnManager.ts`:
  - Thêm method `getNextItems()` để lấy x items tiếp theo (read-only)
  - Thêm method `getCompletableBoxes()` để lấy danh sách boxes có thể hoàn thành
  - Đơn giản hóa API chỉ trả về thông tin items, không có analysis phức tạp
- Tích hợp BoxSpawnManager vào `LevelController.ts`:
  - Thêm property `boxSpawnManager` với reference đến BoxSpawnManager
  - Gọi `boxSpawnManager.initializeBoxData()` trong `start()` lifecycle
- Thêm method `getFirstItems()` trong `BoxSpawnManager.ts`:
  - Lấy id của x item đầu tiên trong currentItemData
  - Validation input count phải > 0
  - Handle edge case khi currentItemData rỗng
  - Return array chứa id của x item đầu tiên với Math.min() để tránh out of bounds
  - Thêm console.log để debug và tracking
- Thêm method `getMostFrequentColorsInFirstItems()` trong `BoxSpawnManager.ts`:
  - Tính x màu (item type) xuất hiện nhiều nhất trong x item đầu tiên
  - Sử dụng Map<number, number> để đếm tần suất xuất hiện hiệu quả
  - Return array với itemId, frequency và percentage được sắp xếp theo tần suất giảm dần
  - Parameter topCount để giới hạn số lượng màu top cần lấy (default: 3)
  - Tích hợp với getFirstItems() để lấy dữ liệu phân tích
  - Thêm console.log để debug và tracking kết quả phân tích

## [1.0.3] - 2025-10-13

### Added
- Tạo class `ItemData` trong `LevelData.ts`:
  - Thêm property `prefab` kiểu Prefab để chứa prefab reference
  - Thêm property `weight` kiểu number để chứa trọng số item (default: 1)
  - Sử dụng `@ccclass` decorator để tương thích với Cocos Creator Inspector
- Thêm `itemDataList` array trong `LevelData.ts`:
  - Property kiểu `ItemData[]` để chứa danh sách item data
  - Sử dụng `@property([ItemData])` decorator để hiển thị trong Inspector
  - Cho phép configure item prefabs và weights trực tiếp từ Editor
- Implement Weight-based Item Distribution System trong `LevelData.ts`:
  - Thêm method `calculateItemCounts()` để tính số lượng từng item theo weight
  - Đảm bảo mỗi item có số lượng chia hết cho 3 và totalItem cũng chia hết cho 3
  - Logic phân phối items còn lại cho item có weight cao nhất
  - Thêm method `generateSpawnOrder()` để tạo danh sách spawn đã xáo trộn
  - Implement Fisher-Yates shuffle algorithm trong `shuffleArray()`
  - Thêm các getter methods: `getSpawnOrder()`, `getItemCounts()`, `regenerateSpawnOrder()`
- Implement Item Pool System trong `ItemFactory.ts`:
  - Tạo 2D array `_itemPool` để quản lý pool cho từng loại item
  - Thêm method `initializePool()` để khởi tạo pool dựa trên LevelData
  - Pre-instantiate tất cả items theo số lượng đã tính và set inactive
  - Tích hợp với LevelData để lấy spawn order và item counts
- Implement Sequential Spawn System trong `ItemFactory.ts`:
  - Thêm method `spawnNextItem()` để spawn item theo thứ tự đã xáo trộn
  - Thêm method `spawnMultipleItems()` để spawn nhiều items cùng lúc
  - Thêm method `getItemFromPool()` để lấy item inactive từ pool
  - Auto-increment spawn index và clear items khỏi available list
  - Thêm method `returnItemToPool()` để trả item về pool (deactivate)
- Thêm Pool Management System trong `ItemFactory.ts`:
  - Thêm method `clearPool()` để destroy tất cả items trong pool
  - Thêm method `resetSpawnIndex()` để reset và spawn lại từ đầu
  - Thêm method `getSpawnInfo()` để lấy thông tin trạng thái spawn
  - Thêm method `hasItemsToSpawn()` để kiểm tra còn items để spawn không
  - Auto cleanup trong `onDestroy()` lifecycle
- Implement Archimedes Force system trong `StablePoint.ts`:
  - Thêm method `applyArchimedesForce()` để tính toán và áp dụng lực đẩy Archimedes
  - Thêm property `radius` để định nghĩa bán kính object cho tính toán ngập nước
  - Logic tính toán submersion ratio dựa trên water level và object dimensions
  - Tích hợp với physics system thông qua `FloatingItem.addForce()`
- Implement Gravity system trong `StablePoint.ts`:
  - Thêm method `applyGravity()` để áp dụng lực trọng trường
  - Sử dụng `GameConfig.GRAVITY_MULTIPLIER` để điều chỉnh cường độ trọng lực
  - Tích hợp với physics system thông qua `FloatingItem.addForce()`
- Implement Physics State Management system trong `StablePoint.ts`:
  - Thêm enum `EState` với 3 trạng thái: Above, Plane, Below
  - Thêm property `state` để theo dõi trạng thái object trong nước
  - Thêm method `handlePhysics()` để quản lý physics loop chính
  - Thêm method `checkWaterStatus()` để tự động cập nhật trạng thái dựa trên vị trí
  - Logic switch-case để áp dụng physics effects phù hợp với từng trạng thái
- Thêm Physics configuration trong `GameConfig.ts`:
  - Thêm constant `ARCHIMEDES_FORCE_MULTIPLIER` với giá trị mặc định 1.0
  - Thêm constant `WATER_LEVEL` với giá trị mặc định 0.0
  - Thêm constant `GRAVITY_MULTIPLIER` với giá trị mặc định 9.81
  - Tạo section Physics riêng biệt để quản lý các thông số vật lý

### Changed
- Convert Unity `ApplyBoilingForce()` method sang Cocos Creator trong `StablePoint.ts`:
  - Chuyển đổi từ Unity C# syntax sang TypeScript
  - Thay thế `UnityEngine.Random.insideUnitSphere` bằng custom random Vec3 generation
  - Thay thế `AddForce()` bằng `applyForce()` của RigidBody component
  - Thêm proper type annotations và null checks
  - Thêm detailed comments giải thích logic conversion
- Tích hợp Archimedes Force vào physics loop trong `FloatingItem.ts`:
  - Thêm `stablePoint.applyArchimedesForce()` vào method `handlePhysics()`
  - Archimedes force được áp dụng song song với boiling force mỗi frame
- Convert Unity `AddForce()` method sang Cocos Creator trong `FloatingItem.ts`:
  - Chuyển đổi từ Unity C# syntax (`public void AddForce`) sang TypeScript (`public addForce`)
  - Thay thế `Vector3` bằng `Vec3` của Cocos Creator
  - Thay thế `_rigidbody.AddForceAtPosition()` bằng `_rigidbody.applyForce()`
  - Thay thế `transform.TransformPoint()` bằng `this.node.getWorldPosition().add()`
  - Thêm null check cho RigidBody component với warning message
  - Thêm proper type annotations và return type
- Convert Unity velocity limiting logic sang Cocos Creator trong `FloatingItem.ts`:
  - Thay thế `_rigidbody.linearVelocity` bằng `this.rigidbody.getLinearVelocity()`
  - Thay thế `_rigidbody.linearVelocity =` bằng `this.rigidbody.setLinearVelocity()`
  - Thay thế `magnitude` bằng `length()` method của Vec3
  - Thay thế `normalized` bằng `clone().normalize()` để tránh mutate vector gốc
  - Thêm `maxVelocity` property với default value 10
  - Sử dụng `multiplyScalar()` thay vì operator overloading
- Convert Unity angular velocity limiting logic sang Cocos Creator trong `FloatingItem.ts`:
  - Chuyển đổi từ Unity C# syntax (`private void LimitAngularVelocity`) sang TypeScript (`limitAngularVelocity()`)
  - Thay thế `_rigidbody.angularVelocity` bằng `this.rigidbody.getAngularVelocity()`
  - Thay thế `_rigidbody.angularVelocity =` bằng `this.rigidbody.setAngularVelocity()`
  - Thêm `maxAngularVelocity` property với default value 5
  - Sử dụng cùng pattern như `limitVelocity()` với Vec3 operations

### Fixed
- Sửa lỗi duplicate code trong `StablePoint.ts`:
  - Xóa duplicate method `ApplyGravity()` với C# syntax sai
  - Thay thế bằng method `applyGravity()` đúng TypeScript syntax
  - Sử dụng đúng Cocos Creator API với `Vec3` và `FloatingItem.addForce()`
- Sửa lỗi C# syntax trong physics methods của `StablePoint.ts`:
  - Convert `HandlePhysic()` từ C# sang TypeScript thành `handlePhysics()`
  - Convert `CheckWaterStatus()` từ C# sang TypeScript thành `checkWaterStatus()`
  - Thay thế `ArgumentOutOfRangeException` bằng `Error` của JavaScript
  - Thay thế `var` bằng `const` và sử dụng proper TypeScript typing
  - Sửa method naming convention từ PascalCase sang camelCase

## [1.0.2] - 2025-10-10

### Added
- **APPLIED** Custom Frame Rate Control System trong `FloatingItem.ts`:
  - Thêm logic kiểm tra itemCount phải chia hết cho 3
  - Thêm logic kiểm tra mỗi loại item phải có số lượng chia hết cho 3
  - Implement `spawnItems()` method với shuffle algorithm để tạo độ phong phú
  - Thêm Fisher-Yates shuffle algorithm trong `shuffleArray()` method
  - Thêm `_spawnedItems` array để quản lý các item đã spawn
  - Thêm `_spawnOrder` array để giữ thứ tự spawn (sau khi shuffle)
  - Thêm properties `spawnedItems` và `spawnedItemsCount` để truy cập spawned items
  - Thêm `clearSpawnedItems()` method để xóa tất cả spawned items
  - Thêm `getSpawnedItem()` method để lấy item theo index
  - Thêm `getSpawnOrder()` method để lấy thứ tự spawn
  - Thêm `getItemsByType()` method để lấy items theo type index
- Implement item spawning system trong `LevelData.ts`:
  - Thêm logic kiểm tra itemCount phải chia hết cho 3
  - Thêm logic kiểm tra mỗi loại item phải có số lượng chia hết cho 3
  - Implement `spawnItems()` method với shuffle algorithm để tạo độ phong phú
  - Thêm Fisher-Yates shuffle algorithm trong `shuffleArray()` method
  - Thêm `_spawnedItems` array để quản lý các item đã spawn
  - Thêm `_spawnOrder` array để giữ thứ tự spawn (sau khi shuffle)
  - Thêm properties `spawnedItems` và `spawnedItemsCount` để truy cập spawned items
  - Thêm `clearSpawnedItems()` method để xóa tất cả spawned items
  - Thêm `getSpawnedItem()` method để lấy item theo index
  - Thêm `getSpawnOrder()` method để lấy thứ tự spawn
  - Thêm `getItemsByType()` method để lấy items theo type index

## [1.0.1] - 2025-10-08

### Added
- Tạo Trail3D component hoàn chỉnh trong `Trail3D.ts`:
  - Hệ thống trail 3D sử dụng Sprite nodes thay vì mesh rendering để tương thích tốt với Cocos Creator 3.8.7
  - Properties đầy đủ: trailWidth, trailLength, minDistance, maxPoints, trailColor, useFadeEffect, useScaleEffect
  - Hiệu ứng fade out và scale down tự động cho các trail points
  - API methods: clearTrail(), pauseTrail(), resumeTrail(), setTrailColor(), setTrailWidth(), setTrailMaterial()
  - Hiệu ứng burst trail với createBurstTrail() để tạo nhiều điểm cùng lúc
  - Tối ưu hiệu suất với giới hạn maxPoints và cleanup tự động
  - Hỗ trợ SpriteFrame và Material tùy chỉnh
- Tạo documentation `Trail3D_README.md` với hướng dẫn chi tiết:
  - Cách sử dụng component và cấu hình properties
  - Bảng mô tả đầy đủ các properties trong Inspector
  - Ví dụ code hoàn chỉnh cho PlayerController
  - Lưu ý về hiệu suất và tương thích
- Convert Unity HotPot/3D/Objects shader sang Cocos Creator 3.8.7 format trong `shaderItem.effect`:
  - Chuyển đổi từ Unity HLSL sang Cocos GLSL syntax
  - Convert properties: `_MainTex` thành `mainTexture`, `_Smoothness` thành `smoothness`, `_SpecColor` thành `specColor`, `_UseMatCap` thành `useMatCap`, `_Matcap` thành `matcapTexture`
  - Implement MatCap technique với view space normal calculation cho realistic lighting
  - Convert vertex shader: position transform, UV mapping với tiling/offset, world normals, view direction, MatCap UV calculation
  - Convert fragment shader: texture sampling, conditional MatCap/standard lighting, custom specular reflection với reflect và pow functions
  - Giữ nguyên logic lighting, specular và MatCap blending từ Unity shader gốc
  - Thêm shadow caster pass để hỗ trợ shadow mapping
  - Sử dụng macro system với USE_MATCAP để conditional rendering
- Thêm Tiling & Offset support cho `TableShader.effect`:
  - Thêm property `tilingOffset` với format [tileX, tileY, offsetX, offsetY]
  - Thêm `mainTex_ST` uniform trong shared-ubos để lưu tiling/offset values
  - Implement UV transformation trong vertex shader: `v_uv = a_texCoord * mainTex_ST.xy + mainTex_ST.zw`
  - Tương đương với Unity's `TRANSFORM_TEX` macro
- Convert Unity FakeShadow shader sang Cocos Creator format trong `FakeShadow.effect`:
  - Chuyển đổi từ Unity HLSL sang Cocos GLSL syntax
  - Convert properties: `_MainTex` thành `mainTexture`, `_ColorSha` thành `shadowColor`
  - Implement multiply blending với `blendSrc: zero, blendDst: src_color`
  - Convert vertex shader: simple position transform và UV pass-through
  - Convert fragment shader: texture sampling, shadow color mixing với clamp và mix functions
  - Giữ nguyên logic fake shadow từ Unity shader gốc
- Convert Unity Unlit_Assets shader sang Cocos Creator format trong `UnlitAsset.effect`:
  - Chuyển đổi từ Unity HLSL sang Cocos GLSL syntax
  - Convert properties: `_MainTex` thành `mainTexture`, `_Depth` thành `depthValue`
  - Thêm `mainColor` property để tint màu
  - Convert vertex shader: transform matrices, UV mapping, world normals, view direction, depth modification
  - Convert fragment shader: texture sampling, custom lighting, specular reflection với reflect và pow functions
  - Enable specular highlights (khác với TableShader có comment specular code)
  - Giữ nguyên tất cả logic lighting và specular từ Unity shader gốc
- Convert Unity ShaderGraph Pot sang Cocos Creator format trong `Pot.effect`:
  - Chuyển đổi từ Unity ShaderGraph generated code sang Cocos GLSL syntax
  - Convert properties: `_Texture` thành `mainTexture`, `_Matcap` thành `matcapTexture`
  - Thêm `mainColor` property để tint màu
  - Implement matcap technique với view space normal calculation
  - Convert vertex shader: position transform, UV mapping, world normal, view space normal cho matcap
  - Convert fragment shader: texture sampling, matcap UV calculation, blending logic (matcap + texture) * texture
  - Sử dụng macro system với USE_MAIN_TEXTURE và USE_MATCAP để conditional rendering
  - Giữ nguyên logic blending từ Unity ShaderGraph: Add node + Multiply node
- Convert Unity Boiling Water shader sang Cocos Creator format trong `BoilingWater.effect`:
  - Chuyển đổi từ Unity URP HLSL sang Cocos GLSL syntax
  - Convert properties: `_ColorWater` thành `colorWater`, `_Depth` thành `depth`, `_FoamWidth` thành `foamWidth`, etc.
  - Implement PolarCoordinates function để tạo hiệu ứng circular wave
  - Convert vertex shader: height displacement với noise texture, tangent space calculation
  - Convert fragment shader: foam effects, water color blending, normal mapping
  - Giữ nguyên logic water simulation từ Unity shader gốc
  - Thêm comment về limitation: không có access đến camera opaque texture trong Cocos

### Changed
- Cải thiện `BoilingWater.effect` để gần giống Unity hơn:
  - Thay đổi default colors: colorWater thành màu cam nâu [0.8, 0.4, 0.2], colorDepth thành nâu đậm [0.4, 0.1, 0.05]
  - Implement multi-layer bubble pattern với 3 layers noise (large, medium, small bubbles)
  - Thêm depth variation từ center ra edge để tạo hiệu ứng 3D
  - Implement surface ripples với normal map và simple lighting
  - Thêm edge foam effect với animated noise
  - Tối ưu hóa performance và tránh color overflow
- Thêm Advanced Effects System cho `BoilingWater.effect`:
  - **Steam/Vapor Effect**: Hơi nước bay lên từ surface với `steamIntensity`, `steamSpeed`
  - **Heat Shimmer**: Distortion effect như không khí nóng với `shimmerIntensity`, `shimmerSpeed`  
  - **Bubble Burst Effect**: Bọt nước nổ tạo expanding ripples với `burstIntensity`, `burstFrequency`
  - **Temperature Zones**: Hot spots với màu đỏ cam sử dụng `hotSpotIntensity`, `hotSpotColor`
  - **Oil/Fat Layer**: Iridescent rainbow colors với `oilIntensity`, `oilSpeed`
  - Tất cả effects có conditional rendering để tối ưu performance
  - Combine multiple noise layers và time-based animation cho realistic look
- Convert Unity shader "Hotpot/Table" sang Cocos Creator 3.8.7 format trong `TableShader.effect`:
  - Chuyển đổi từ Unity HLSL sang Cocos GLSL syntax
  - Convert properties: `_MainTex` thành `mainTexture`, `_Depth` thành `depth`
  - Thêm `mainColor` property để tint màu
  - Convert vertex shader: transform matrices, UV mapping, world normals, view direction
  - Convert fragment shader: texture sampling, custom lighting với dot product và smoothstep
  - Giữ nguyên logic lighting và color blending từ Unity shader gốc
  - Thêm comment cho specular reflection code (đã comment trong Unity gốc)

### Fixed
- Sửa lỗi compile shader trong `TableShader.effect`:
  - Loại bỏ `uniform sampler2D mainTex` khỏi vertex shader (không cần thiết)
  - Thêm macro system với `USE_TEXTURE` để quản lý texture sampling
  - Thêm `#include <macro-remapping>` trong fragment shader
  - Thêm `embeddedMacros: { USE_TEXTURE: true }` cho cả opaque và transparent techniques
  - Sửa property name từ `depth` thành `depthValue` để tránh conflict với built-in
  - Thay thế `gl_FragColor` bằng `layout(location = 0) out vec4 fragColor` để tương thích GLSL ES 3.0+

## [1.0.0] - 2025-10-01

### Added
- Implement Singleton pattern cho `BoxContainer.ts`:
  - Thêm static Instance property để truy cập global instance
  - Thêm onLoad() và onDestroy() lifecycle methods để quản lý singleton
  - Thêm warning khi phát hiện multiple instances
- Implement Singleton pattern cho `ShelfContainer.ts`:
  - Thêm static Instance property để truy cập global instance
  - Thêm onLoad() và onDestroy() lifecycle methods để quản lý singleton
  - Thêm warning khi phát hiện multiple instances
- Implement logic `onPick()` trong `Item.ts` với khả năng:
  - Tìm kiếm Box có ID trùng với Item trong BoxContainer
  - Đặt Item vào BoxSlot trống đầu tiên của Box phù hợp
  - Fallback đặt Item vào ShelfSlot trống nếu không tìm thấy Box phù hợp
- Thêm property `box` và getter `Box` trong `ContainSlot.ts` để chứa Box component
- Thêm getter `Slots` trong `Box.ts` để truy cập danh sách BoxSlot
- Thêm getter `ContainSlots` trong `BoxContainer.ts` để truy cập danh sách ContainSlot
- Thêm getter `Slots` trong `ShelfContainer.ts` để truy cập danh sách ShelfSlot
- Thêm method `findAvailableSlotForItem()` trong `BoxContainer.ts` để tìm BoxSlot trống cho Item có ID cụ thể
- Thêm method `findAvailableSlot()` trong `ShelfContainer.ts` để tìm ShelfSlot trống đầu tiên
- Implement animation system trong `BoxSlot.addItem()` với 3 tween song song:
  - Tween worldPosition: Di chuyển item từ vị trí hiện tại đến vị trí slot
  - Tween scale: Thu nhỏ item từ scale hiện tại về 0.5
  - Tween eulerAngles: Xoay item về góc (0,0,0)
- Hoàn thiện hàm `checkRayCastHit` trong `PickItemHandler.ts` với logic:
  - Gọi hàm `stopPick()` để tắt outline của item hiện tại
  - Lưu `currentItem` = node vừa raycast được
  - Gọi hàm `turnOnOutline()` để bật outline cho item mới
- Thêm hàm `stopPick()` để xử lý việc tắt outline của item hiện tại
- Thêm hàm `turnOnOutline()` và `turnOffOutline()` để quản lý hiệu ứng outline
- Thêm import `Node` từ 'cc' để sử dụng trong code
- Kết nối `checkRayCastHit` với `onTouchStart` để xử lý input
- Thêm `@executeInEditMode(true)` cho `GridHozirontal.ts` để chạy được trong Editor
- Thêm biến `ArrangeNow` trong `GridHozirontal.ts` để trigger layout arrangement từ Inspector

### Changed
- Refactor logic `onPick()` trong `Item.ts` để clean và maintainable hơn:
  - Sử dụng `BoxContainer.findAvailableSlotForItem()` thay vì duyệt trực tiếp
  - Sử dụng `ShelfContainer.findAvailableSlot()` thay vì duyệt trực tiếp
  - Giảm từ 47 dòng code xuống còn 26 dòng, dễ đọc và maintain hơn
- Cập nhật logic `onPick()` trong `Item.ts` để sử dụng Singleton pattern thay vì `getComponentInChildren()`:
  - Thay thế `this.node.scene.getComponentInChildren(BoxContainer)` bằng `BoxContainer.Instance`
  - Thay thế `this.node.scene.getComponentInChildren(ShelfContainer)` bằng `ShelfContainer.Instance`
  - Cải thiện performance bằng cách tránh việc search trong scene tree
- Cập nhật `Item.ts` với import BoxContainer và ShelfContainer để hỗ trợ logic onPick
- Cập nhật `PickItemHandler.ts` với logic pick item hoàn chỉnh
- Sửa `GridHozirontal.ts` để có thể chạy trong Editor mode với button trigger thay vì auto-start
- Sửa logic `GridHozirontal.ts` để làm việc với Node 3D thay vì UI Transform:
  - Thay thế `UITransform` bằng `BoxCollider` và `scale` để tính kích thước
  - Thêm property `containerWidth` để định nghĩa chiều rộng container 3D
  - Cập nhật `_calculateSizes()` để tương thích với 3D nodes
  - Chỉ căn chỉnh các node con có component `ShelfSlot` và đang active

### Fixed
- Sửa method `addItem()` trong `ShelfSlot.ts` để thực sự gán linkItem thay vì throw error
