# Boiling Water Shader - Cocos Creator 3.8.7

## Tổng Quan
Shader này được convert từ Unity URP "HotPot/3D/Boiling Water" sang Cocos Creator 3.8.7. Shader tạo hiệu ứng nước lẩu sôi với bọt khí và animation sóng.

## Tính Năng Đã Convert
✅ **PolarCoordinates Function**: Tạo hiệu ứng sóng tròn từ tâm  
✅ **Height Displacement**: Vertex animation dựa trên noise texture  
✅ **Foam Effects**: Hiệu ứng bọt khí với noise animation  
✅ **Water Color Blending**: Pha trộn màu nước theo độ sâu  
✅ **Normal Mapping**: Áp dụng normal map cho surface detail  
✅ **Tangent Space Calculation**: Tính toán tangent space cho normal mapping  
✅ **Time-based Animation**: Animation dựa trên cc_time.x  

## Properties
- **colorWater**: Màu nước chính
- **depth**: Độ sâu nước để blend màu
- **colorDepth**: Màu nước ở vùng sâu
- **foamWidth**: Độ rộng vùng bọt khí
- **foamEdge**: Độ mềm của edge bọt khí
- **noiseTex**: Texture pack chứa noise patterns (R,G,B,A channels)
- **noiseBump**: Normal map texture cho surface detail
- **noiseControl**: Vector4 điều khiển noise (scale, speed, etc.)

## Hạn Chế & Khác Biệt So Với Unity

### ❌ Camera Opaque Texture
**Vấn đề**: Unity shader sử dụng `_CameraOpaqueTexture` để sample màu scene phía sau, tạo hiệu ứng refraction và depth-based effects.

**Giải pháp hiện tại**: Sử dụng màu solid thay thế
```glsl
// Unity (không khả dụng trong Cocos)
half4 final = tex2D(_CameraOpaqueTexture, screenPosition+offset*0.005);

// Cocos (simplified)
vec4 final = vec4(colorWater.rgb, 1.0);
```

### ❌ Depth Buffer Access
**Vấn đề**: Unity shader đọc depth buffer để tính foam effects và water edge detection.

**Giải pháp hiện tại**: Sử dụng world position thay thế
```glsl
// Unity (không khả dụng trong Cocos)
half foamMask = tex2D(_CameraOpaqueTexture, screenPosition).a;

// Cocos (simplified)
float foamMask = 1.0; // Placeholder
```

## Cách Cải Thiện Trong Tương Lai

### 1. Render Texture Setup
Tạo render texture để capture scene color:
```typescript
// Trong TypeScript component
const renderTexture = new RenderTexture();
renderTexture.reset({
    width: 1024,
    height: 1024,
    colorFormat: RenderTexture.PixelFormat.RGBA8888
});
```

### 2. Custom Depth Pass
Implement depth pass riêng để có depth information:
```glsl
// Thêm vào vertex shader
out float v_depth;
v_depth = gl_Position.z / gl_Position.w;
```

### 3. Multi-Pass Rendering
Setup multi-pass để capture scene trước khi render water:
1. Pass 1: Render scene không có water
2. Pass 2: Render water với scene texture

## Cách Sử Dụng

1. **Tạo Material**: Tạo material mới và assign `BoilingWater.effect`
2. **Setup Textures**: 
   - `noiseTex`: Texture có 4 channels (R,G,B,A) cho các noise patterns khác nhau
   - `noiseBump`: Normal map texture
3. **Adjust Properties**: Điều chỉnh các properties để có hiệu ứng mong muốn
4. **Apply to Mesh**: Apply material lên mesh plane hoặc water surface

## Performance Notes
- Shader sử dụng nhiều texture sampling → cần optimize cho mobile
- Animation liên tục → có thể ảnh hưởng battery life
- Tangent space calculation → có thể cache nếu geometry không đổi

## Compatibility
- ✅ Cocos Creator 3.8.7
- ✅ WebGL 2.0
- ✅ Mobile devices (với performance tuning)
- ❌ WebGL 1.0 (do sử dụng GLSL ES 3.0 features)
