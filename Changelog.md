# Changelog

Tất cả các thay đổi quan trọng của dự án sẽ được ghi lại trong file này.

## [Unreleased] - 2025-10-01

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
