# HadilaoPuzzle PLA - Hệ Thống Script Base

## Tổng Quan Game
Game PLA (Pick, Lift, Arrange) với gameplay:
- Pick các object 3D bằng raycast + camera
- Di chuyển objects lên các slot trên kệ
- Quản lý trạng thái game và level progression

## Kiến Trúc Hệ Thống (SOLID Principles)

### 🎮 Core Management Layer
```
GameManager (Singleton)
├── Quản lý toàn bộ game state
├── Khởi tạo và điều phối các manager khác
├── Handle game lifecycle (start, pause, resume, end)
└── Event system central hub
```

### 🎯 Level Management Layer
```
LevelController
├── Quản lý logic của từng level
├── Load/unload level data
├── Track level objectives và completion
└── Communicate với GameManager

LevelData (ScriptableObject-like)
├── Chứa thông tin static của level
├── Object spawn positions
├── Slot configurations
└── Win conditions
```

### 🎪 Interaction System
```
InputManager
├── Handle mouse/touch input
├── Raycast detection
├── Input event broadcasting
└── Camera interaction

InteractionController
├── Quản lý logic pick/drop objects
├── Object selection state
├── Validate placement rules
└── Animation coordination
```

### 📦 Object Management
```
ObjectController
├── Quản lý tất cả interactive objects
├── Object pooling system
├── State management (idle, picked, placed)
└── Physics và collision

PickableObject
├── Individual object behavior
├── Visual feedback (highlight, outline)
├── Animation states
└── Placement validation

SlotManager
├── Quản lý tất cả slots trên kệ
├── Slot availability tracking
├── Placement validation
└── Visual feedback cho slots

Slot
├── Individual slot behavior
├── Accept/reject objects
├── Visual states (empty, occupied, highlighted)
└── Snap positioning
```

### 🎨 UI & Feedback System
```
UIManager
├── Quản lý tất cả UI elements
├── HUD updates (score, objectives)
├── Menu transitions
└── Popup management

AudioManager
├── Sound effects management
├── Background music
├── Audio pooling
└── Volume controls

EffectManager
├── Particle effects
├── Visual feedback
├── Animation sequences
└── Screen effects
```

### 📊 Data & Progress System
```
DataManager
├── Save/load game progress
├── Player statistics
├── Settings persistence
└── Level unlock status

ScoreManager
├── Score calculation
├── Combo system
├── Achievement tracking
└── Leaderboard integration
```

## Mối Quan Hệ Giữa Các Script

### Dependency Hierarchy (Top → Bottom)
```
GameManager
├── LevelController
├── InputManager  
├── UIManager
├── AudioManager
├── DataManager
└── ScoreManager

LevelController
├── ObjectController
├── SlotManager
├── InteractionController
└── EffectManager

ObjectController
└── PickableObject (nhiều instances)

SlotManager  
└── Slot (nhiều instances)

InteractionController
├── PickableObject
└── Slot
```

### Event Communication Flow
```
Input → InputManager → InteractionController → ObjectController/SlotManager
                   ↓
              GameManager ← LevelController ← Win/Lose Conditions
                   ↓
              UIManager + AudioManager + EffectManager
```

## Cấu Trúc Thư Mục Đề Xuất
```
assets/Game/Scripts/
├── Core/
│   ├── GameManager.ts
│   ├── LevelController.ts
│   └── LevelData.ts
├── Input/
│   ├── InputManager.ts
│   └── InteractionController.ts
├── Objects/
│   ├── ObjectController.ts
│   ├── PickableObject.ts
│   ├── SlotManager.ts
│   └── Slot.ts
├── UI/
│   ├── UIManager.ts
│   └── MenuController.ts
├── Audio/
│   └── AudioManager.ts
├── Effects/
│   └── EffectManager.ts
├── Data/
│   ├── DataManager.ts
│   └── ScoreManager.ts
└── Utils/
    ├── EventSystem.ts
    ├── ObjectPool.ts
    └── Constants.ts
```

## Nguyên Tắc Thiết Kế

### Single Responsibility Principle (SRP)
- Mỗi script chỉ quản lý 1 nhiệm vụ cụ thể
- GameManager: Game state, LevelController: Level logic, InputManager: Input handling

### Open/Closed Principle (OCP)
- Dễ dàng extend thêm object types mới
- Thêm slot types mới mà không modify existing code

### Liskov Substitution Principle (LSP)
- PickableObject có thể được thay thế bởi các subclass
- Slot có thể có nhiều variant khác nhau

### Interface Segregation Principle (ISP)
- Interfaces nhỏ, focused cho từng chức năng
- IPickable, ISlottable, IInteractable

### Dependency Inversion Principle (DIP)
- High-level modules không depend vào low-level modules
- Sử dụng events và interfaces để loose coupling

## Luồng Hoạt Động Chính

### Game Start
1. GameManager khởi tạo tất cả managers
2. DataManager load player progress
3. UIManager hiển thị main menu
4. AudioManager setup background music

### Level Start
1. LevelController load level data
2. ObjectController spawn objects theo positions
3. SlotManager setup slots
4. InputManager enable interaction
5. UIManager update HUD

### Gameplay Loop
1. InputManager detect mouse click
2. Raycast hit PickableObject
3. InteractionController handle pick logic
4. ObjectController update object state
5. Visual/Audio feedback
6. Check win conditions

### Level Complete
1. LevelController detect completion
2. ScoreManager calculate final score
3. DataManager save progress
4. UIManager show completion screen
5. Transition to next level

## Tính Năng Mở Rộng Dễ Dàng

- **New Object Types**: Extend PickableObject
- **Special Slots**: Extend Slot với custom logic
- **Power-ups**: Thêm vào InteractionController
- **Animations**: Integrate với EffectManager
- **Multiplayer**: Extend GameManager với network layer

---

*Thiết kế này đảm bảo code clean, maintainable và scalable cho dự án PLA game.*
