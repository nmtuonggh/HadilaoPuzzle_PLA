# Changelog

Tất cả các thay đổi quan trọng của dự án sẽ được ghi lại trong file này.

## [Unreleased] - 2025-09-29

### Added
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
- Cập nhật `PickItemHandler.ts` với logic pick item hoàn chỉnh
- Sửa `GridHozirontal.ts` để có thể chạy trong Editor mode với button trigger thay vì auto-start
- Sửa logic `GridHozirontal.ts` để làm việc với Node 3D thay vì UI Transform:
  - Thay thế `UITransform` bằng `BoxCollider` và `scale` để tính kích thước
  - Thêm property `containerWidth` để định nghĩa chiều rộng container 3D
  - Cập nhật `_calculateSizes()` để tương thích với 3D nodes
  - Chỉ căn chỉnh các node con có component `ShelfSlot` và đang active
