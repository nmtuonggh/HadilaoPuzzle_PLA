import { _decorator, Component, RenderTexture, Camera, Material, view, CCInteger, Layers, Node, renderer, screen, Size } from 'cc';

const { ccclass, property, executeInEditMode } = _decorator;

/**
 * SceneTextureCapturer - Capture scene vào RenderTexture với các tối ưu hóa
 * 
 * ## Giải thích: Custom Render Flow/Stage vs Camera riêng
 * 
 * ### Cách lý tưởng: True Blit/Copy Framebuffer
 * - Copy framebuffer sau khi render → chỉ 1 blit operation
 * - Cocos Creator 3.8 **KHÔNG** cung cấp API public cho việc này
 * - Custom Render Pipeline (experimental) có thể làm được nhưng:
 *   + API không ổn định, có thể break giữa các version
 *   + Documentation chưa đầy đủ
 *   + Phức tạp để implement và maintain
 * 
 * ### Cách thực tế: Camera riêng TỐI ƯU HÓA (script này)
 * Vẫn dùng camera riêng nhưng với nhiều tối ưu:
 * 1. **Giảm resolution** (0.5x = 75% pixel savings)
 * 2. **Skip frames** (capture mỗi 2-3 frame)
 * 3. **Giảm visibility** (không render UI, water, effects không cần)
 * 4. **Priority thấp hơn** (render trước main camera)
 * 
 * ### So sánh Performance
 * | Approach | Draw Calls | Pixels | Stable |
 * |----------|-----------|--------|--------|
 * | Camera full | 2x | 100% | ✓ |
 * | Camera optimized | 2x | 25-50% | ✓ |
 * | True Blit | 1x | ~0% | ✗ |
 * 
 * @usage
 * 1. Attach script này vào node riêng trong scene
 * 2. Assign mainCamera (camera chính để clone settings)
 * 3. Assign targetTexture (SceneTexture.rt)
 * 4. Assign waterMaterial (để auto-assign opaqueTexture)
 * 5. Tùy chỉnh captureInterval và resolutionScale
 */
@ccclass('SceneTextureCapturer')
@executeInEditMode
export class SceneTextureCapturer extends Component {
    //#region Properties
    @property({ type: Camera, tooltip: 'Camera chính của game - sẽ clone settings từ camera này' })
    mainCamera: Camera | null = null;

    @property({ type: RenderTexture, tooltip: 'RenderTexture để capture scene (SceneTexture.rt)' })
    targetTexture: RenderTexture | null = null;

    @property({ type: Material, tooltip: 'Material của water shader - auto assign opaqueTexture' })
    waterMaterial: Material | null = null;

    @property({ tooltip: 'Bật/tắt capture' })
    enableCapture: boolean = true;

    @property({ type: CCInteger, tooltip: 'Capture mỗi N frame. Cao hơn = performance tốt hơn, water "giật" hơn', min: 1, max: 10 })
    captureInterval: number = 1;

    @property({ tooltip: 'Scale resolution xuống (0.5 = half = 75% pixel savings)', min: 0.25, max: 1.0, step: 0.05 })
    resolutionScale: number = 0.5;

    @property({ tooltip: 'Visibility layers cho capture camera. Bỏ UI, Water layers' })
    captureVisibility: number = Layers.Enum.DEFAULT;

    @property({ tooltip: 'Priority của capture camera (thấp hơn main camera)' })
    capturePriority: number = -10;

    @property({ tooltip: 'Sync transform với main camera mỗi frame' })
    syncTransform: boolean = true;

    @property({ tooltip: 'Tự động resize texture khi screen size thay đổi (orientation, window resize)' })
    autoResizeTexture: boolean = true;
    //#endregion

    //#region Private Variables
    private _frameCount: number = 0;
    private _captureCamera: Camera | null = null;
    private _isInitialized: boolean = false;
    private _lastScreenSize: Size = new Size(0, 0);
    //#endregion

    //#region Lifecycle
    onLoad() {
        this.initializeCapture();
    }

    lateUpdate() {
        if (!this._isInitialized || !this.enableCapture) return;
        
        // Sync transform với main camera
        if (this.syncTransform && this._captureCamera && this.mainCamera) {
            this.syncCameraTransform();
        }

        // Check screen size change và auto resize texture
        if (this.autoResizeTexture) {
            this.checkScreenSizeChange();
        }

        this._frameCount++;
        
        // Kiểm tra interval - bật/tắt capture camera
        if (this._captureCamera) {
            const shouldCapture = this._frameCount % this.captureInterval === 0;
            this._captureCamera.enabled = shouldCapture;
        }
    }

    onDestroy() {
        this.cleanup();
    }
    //#endregion

    //#region initializeCapture
    /**
     * Khởi tạo capture system
     */
    private initializeCapture(): void {
        if (!this.validateSetup()) return;

        // Tạo capture camera
        this.createCaptureCamera();

        // Lưu screen size hiện tại
        const visibleSize = view.getVisibleSize();
        this._lastScreenSize.width = visibleSize.width;
        this._lastScreenSize.height = visibleSize.height;

        // Cập nhật resolution texture theo screen size
        this.updateTextureResolution();

        // Auto assign texture cho water material
        this.assignTextureToMaterial();

        this._isInitialized = true;
        this.logInitInfo();
    }
    //#endregion

    //#region validateSetup
    /**
     * Validate các property cần thiết
     */
    private validateSetup(): boolean {
        if (!this.mainCamera) {
            console.warn('[SceneTextureCapturer] ✗ mainCamera chưa được assign!');
            return false;
        }

        if (!this.targetTexture) {
            console.warn('[SceneTextureCapturer] ✗ targetTexture chưa được assign!');
            return false;
        }

        return true;
    }
    //#endregion

    //#region createCaptureCamera
    /**
     * Tạo camera riêng để capture với các settings tối ưu
     */
    private createCaptureCamera(): void {
        if (!this.mainCamera) return;

        // Tạo node cho capture camera
        const cameraNode = new Node('_CaptureCamera');
        cameraNode.parent = this.node;

        // Thêm Camera component
        this._captureCamera = cameraNode.addComponent(Camera);

        // Clone settings từ main camera
        this.cloneCameraSettings(this.mainCamera, this._captureCamera);

        // Override các settings cho capture
        this._captureCamera.priority = this.capturePriority; // Render trước main
        this._captureCamera.visibility = this.captureVisibility; // Giảm visibility
        this._captureCamera.targetTexture = this.targetTexture; // Render vào texture

        // Sync initial transform
        this.syncCameraTransform();

        console.log('[SceneTextureCapturer] ✓ Created capture camera');
    }
    //#endregion

    //#region cloneCameraSettings
    /**
     * Clone camera settings từ source sang target
     */
    private cloneCameraSettings(source: Camera, target: Camera): void {
        // Projection settings
        target.projection = source.projection;
        target.fov = source.fov;
        target.fovAxis = source.fovAxis;
        target.orthoHeight = source.orthoHeight;
        target.near = source.near;
        target.far = source.far;

        // Clear settings
        target.clearFlags = source.clearFlags;
        target.clearColor = source.clearColor;
        target.clearDepth = source.clearDepth;
        target.clearStencil = source.clearStencil;

        // Render settings
        target.rect = source.rect;
    }
    //#endregion

    //#region syncCameraTransform
    /**
     * Sync transform từ main camera sang capture camera
     */
    private syncCameraTransform(): void {
        if (!this._captureCamera || !this.mainCamera) return;

        const sourceNode = this.mainCamera.node;
        const targetNode = this._captureCamera.node;

        // Sync world position và rotation
        targetNode.setWorldPosition(sourceNode.worldPosition);
        targetNode.setWorldRotation(sourceNode.worldRotation);
    }
    //#endregion

    //#region checkScreenSizeChange
    /**
     * Kiểm tra screen size có thay đổi không (orientation change, window resize)
     * Nếu có thì auto resize texture
     */
    private checkScreenSizeChange(): void {
        const currentSize = view.getVisibleSize();
        
        // So sánh với last known size
        if (currentSize.width !== this._lastScreenSize.width || 
            currentSize.height !== this._lastScreenSize.height) {
            
            console.log(`[SceneTextureCapturer] Screen size changed: ${this._lastScreenSize.width}x${this._lastScreenSize.height} → ${currentSize.width}x${currentSize.height}`);
            
            // Update last size
            this._lastScreenSize.width = currentSize.width;
            this._lastScreenSize.height = currentSize.height;
            
            // Resize texture
            this.updateTextureResolution();
        }
    }
    //#endregion

    //#region updateTextureResolution
    /**
     * Cập nhật resolution của target texture theo screen size hiện tại
     * Đảm bảo aspect ratio luôn khớp với screen
     */
    private updateTextureResolution(): void {
        if (!this.targetTexture) return;

        const visibleSize = view.getVisibleSize();
        const width = Math.floor(visibleSize.width * this.resolutionScale);
        const height = Math.floor(visibleSize.height * this.resolutionScale);

        // Chỉ update nếu size thay đổi
        if (this.targetTexture.width !== width || this.targetTexture.height !== height) {
            this.targetTexture.resize(width, height);
            console.log(`[SceneTextureCapturer] Texture resized: ${width}x${height} (aspect: ${(width/height).toFixed(3)})`);
        }
    }
    //#endregion

    //#region assignTextureToMaterial
    /**
     * Gán texture vào material
     */
    private assignTextureToMaterial(): void {
        if (!this.waterMaterial || !this.targetTexture) return;

        this.waterMaterial.setProperty('opaqueTexture', this.targetTexture);
        console.log('[SceneTextureCapturer] ✓ Assigned texture to water material');
    }
    //#endregion

    //#region logInitInfo
    /**
     * Log thông tin khởi tạo
     */
    private logInitInfo(): void {
        const visibleSize = view.getVisibleSize();
        const fullPixels = visibleSize.width * visibleSize.height;
        const capturePixels = this.targetTexture!.width * this.targetTexture!.height;
        const pixelSavings = Math.round((1 - capturePixels / fullPixels) * 100);

        console.log('[SceneTextureCapturer] ✓ Initialized');
        console.log(`  - Resolution: ${this.targetTexture!.width}x${this.targetTexture!.height} (${Math.round(this.resolutionScale * 100)}% of screen)`);
        console.log(`  - Pixel savings: ${pixelSavings}%`);
        console.log(`  - Capture interval: every ${this.captureInterval} frame(s)`);
        console.log(`  - Priority: ${this.capturePriority} (renders before main camera)`);
    }
    //#endregion

    //#region cleanup
    /**
     * Cleanup resources
     */
    private cleanup(): void {
        if (this._captureCamera) {
            this._captureCamera.node.destroy();
            this._captureCamera = null;
        }
        this._isInitialized = false;
    }
    //#endregion

    //#region setEnableCapture
    /**
     * Bật/tắt capture trong runtime
     */
    public setEnableCapture(enabled: boolean): void {
        this.enableCapture = enabled;
        if (this._captureCamera) {
            this._captureCamera.enabled = enabled;
        }
        console.log(`[SceneTextureCapturer] Capture ${enabled ? 'enabled' : 'disabled'}`);
    }
    //#endregion

    //#region setCaptureInterval
    /**
     * Set capture interval trong runtime
     * @param interval Số frame giữa mỗi lần capture (1-10)
     */
    public setCaptureInterval(interval: number): void {
        this.captureInterval = Math.max(1, Math.min(10, interval));
        console.log(`[SceneTextureCapturer] Capture interval: ${this.captureInterval} frames`);
    }
    //#endregion

    //#region setResolutionScale
    /**
     * Set resolution scale và resize texture
     * @param scale Scale factor (0.25 - 1.0)
     */
    public setResolutionScale(scale: number): void {
        this.resolutionScale = Math.max(0.25, Math.min(1.0, scale));
        this.updateTextureResolution();
        console.log(`[SceneTextureCapturer] Resolution scale: ${Math.round(this.resolutionScale * 100)}%`);
    }
    //#endregion

    //#region getPerformanceInfo
    /**
     * Lấy thông tin performance để debug
     */
    public getPerformanceInfo(): { pixelSavings: number; frameSkipRate: number; effectiveLoad: number } {
        const visibleSize = view.getVisibleSize();
        const fullPixels = visibleSize.width * visibleSize.height;
        const capturePixels = this.targetTexture ? this.targetTexture.width * this.targetTexture.height : 0;
        
        const pixelSavings = Math.round((1 - capturePixels / fullPixels) * 100);
        const frameSkipRate = Math.round((1 - 1 / this.captureInterval) * 100);
        
        // Effective load = (1 - pixel savings) * (1 - frame skip rate)
        const effectiveLoad = Math.round((capturePixels / fullPixels) * (1 / this.captureInterval) * 100);

        console.log(`[SceneTextureCapturer] Performance Info:`);
        console.log(`  - Pixel savings: ${pixelSavings}%`);
        console.log(`  - Frame skip rate: ${frameSkipRate}%`);
        console.log(`  - Effective GPU load: ${effectiveLoad}% of full camera`);
        
        return { pixelSavings, frameSkipRate, effectiveLoad };
    }
    //#endregion

    //#region getCaptureCamera
    /**
     * Lấy reference đến capture camera để customize thêm
     */
    public getCaptureCamera(): Camera | null {
        return this._captureCamera;
    }
    //#endregion

    //#region forceResizeTexture
    /**
     * Force resize texture ngay lập tức (gọi khi cần manual trigger)
     */
    public forceResizeTexture(): void {
        const visibleSize = view.getVisibleSize();
        this._lastScreenSize.width = visibleSize.width;
        this._lastScreenSize.height = visibleSize.height;
        this.updateTextureResolution();
        console.log(`[SceneTextureCapturer] Force resized to match screen: ${visibleSize.width}x${visibleSize.height}`);
    }
    //#endregion

    //#region getTextureInfo
    /**
     * Lấy thông tin texture hiện tại
     */
    public getTextureInfo(): { width: number; height: number; aspectRatio: number; screenAspect: number; isMatching: boolean } {
        const visibleSize = view.getVisibleSize();
        const texWidth = this.targetTexture?.width || 0;
        const texHeight = this.targetTexture?.height || 0;
        const textureAspect = texHeight > 0 ? texWidth / texHeight : 0;
        const screenAspect = visibleSize.height > 0 ? visibleSize.width / visibleSize.height : 0;
        const isMatching = Math.abs(textureAspect - screenAspect) < 0.01;

        console.log(`[SceneTextureCapturer] Texture Info:`);
        console.log(`  - Texture: ${texWidth}x${texHeight} (aspect: ${textureAspect.toFixed(3)})`);
        console.log(`  - Screen: ${visibleSize.width}x${visibleSize.height} (aspect: ${screenAspect.toFixed(3)})`);
        console.log(`  - Aspect ratio match: ${isMatching ? '✓' : '✗'}`);

        return { width: texWidth, height: texHeight, aspectRatio: textureAspect, screenAspect, isMatching };
    }
    //#endregion
}
