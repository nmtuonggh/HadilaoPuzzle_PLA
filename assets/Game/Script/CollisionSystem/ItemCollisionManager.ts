import { _decorator, Component, Vec3, Quat, Node } from 'cc';
import { World } from './World';
import { Object3D } from './Object3D';
import { ObjNode } from './core/ObjNode';

const { ccclass, property } = _decorator;

/**
 * Manager chính cho hệ thống va chạm items
 * Attach vào node chính của scene
 */
@ccclass('ItemCollisionManager')
export class ItemCollisionManager extends Component {
    
    @property(World)
    world: World = null;
    
    @property
    enableDebug: boolean = false;
    
    @property({ tooltip: "Chỉ check items đang di chuyển" })
    onlyCheckMovingItems: boolean = true;
    
    @property({ tooltip: "Số items check mỗi frame (0 = check tất cả)" })
    batchSize: number = 0;
    
    @property({ 
        tooltip: "Penetration resolution strength (0.5 = 50%, 0.2 = 20% softer)",
        range: [0.01, 1.0, 0.01]
    })
    resolutionStrength: number = 0.3;
    
    @property({ 
        tooltip: "Max push distance per frame (tránh items bị bắn xa)",
        range: [0.1, 5.0, 0.1]
    })
    maxPushDistance: number = 1.0;
    
    @property({ 
        tooltip: "Enable smooth resolution (giảm jitter)"
    })
    useSmoothResolution: boolean = false;
    
    @property({ 
        tooltip: "Smooth factor (chỉ dùng khi useSmoothResolution = true)",
        range: [0.1, 1.0, 0.1],
        visible() { return this.useSmoothResolution; }
    })
    smoothFactor: number = 0.3;
    
    // Danh sách tất cả items
    private items: Array<Object3D> = [];
    
    // Items đang di chuyển (cần check collision)
    private movingItems: Set<Object3D> = new Set();
    
    // Batch processing
    private frameCount: number = 0;
    private batchStartIdx: number = 0;
    
    start() {
        //this.initializeItems();
    }
    
    /**
     * Khởi tạo - lấy tất cả items có Object3D component
     */
    private initializeItems() {
        // Tìm tất cả Object3D trong scene
        this.items = this.node.getComponentsInChildren(Object3D);
        
        if (this.enableDebug) {
            console.log(`[ItemCollisionManager] Initialized with ${this.items.length} items`);
            this.items.forEach((item, idx) => {
                console.log(`  [${idx}] ${item.node.name}`);
            });
        }
        
        // Mặc định tất cả items đều active
        this.items.forEach(item => this.movingItems.add(item));
    }
    
    update(dt: number) {
        if (!this.world) return;
        
        // Chọn items cần check
        let itemsToCheck: Array<Object3D>;
        
        if (this.onlyCheckMovingItems) {
            itemsToCheck = Array.from(this.movingItems);
        } else if (this.batchSize > 0) {
            // Batch processing
            itemsToCheck = this.getBatchItems();
        } else {
            // Check tất cả
            itemsToCheck = this.items;
        }
        
        // Check collision cho mỗi item
        for (let item of itemsToCheck) {
            this.checkItemCollisions(item);
        }
        
        this.frameCount++;
    }
    
    /**
     * Lấy batch items để check (để tối ưu performance)
     */
    private getBatchItems(): Array<Object3D> {
        let batch: Array<Object3D> = [];
        let endIdx = Math.min(this.batchStartIdx + this.batchSize, this.items.length);
        
        for (let i = this.batchStartIdx; i < endIdx; i++) {
            batch.push(this.items[i]);
        }
        
        // Update cho lần sau
        this.batchStartIdx = endIdx >= this.items.length ? 0 : endIdx;
        
        return batch;
    }
    
    /**
     * Kiểm tra va chạm của một item với các items khác
     */
    private checkItemCollisions(item: Object3D) {
        // Query các candidates từ octree (broad phase)
        let candidates = this.world.objectQuery(item, false);
        
        if (this.enableDebug && candidates.length > 0) {
            console.log(`[${item.node.name}] Found ${candidates.length} candidates`);
        }
        
        // Check va chạm chính xác với từng candidate (narrow phase)
        for (let candidate of candidates) {
            let other = candidate.obj3D;
            
            // Bỏ qua chính nó
            if (other === item) continue;
            
            // Kiểm tra va chạm bằng GJK/EPA
            let collision = this.world.collision.GJK(item, other);
            
            if (collision) {
                this.onCollisionDetected(item, other, collision, candidate);
            }
        }
    }
    
    /**
     * Xử lý khi phát hiện va chạm
     */
    private onCollisionDetected(
        itemA: Object3D, 
        itemB: Object3D, 
        collisionData: any,
        candidateNode: ObjNode
    ) {
        if (this.enableDebug) {
            console.log(`[COLLISION] ${itemA.node.name} <-> ${itemB.node.name}`);
        }
        
        // Phân giải va chạm
        this.resolveCollision(itemA, itemB, collisionData);
        
        // Gọi callback (override method này nếu cần custom logic)
        this.onItemCollision(itemA, itemB, collisionData);
    }
    
    /**
     * Phân giải va chạm - đẩy 2 items ra khỏi nhau
     */
    private resolveCollision(itemA: Object3D, itemB: Object3D, data: any) {
        let dir = data.dir;      // Vec3 - hướng phân giải
        let dist = data.dist;    // number - khoảng cách xuyên thủng
        
        // Apply resolution strength
        let pushAmount = dist * this.resolutionStrength;
        
        // Clamp to max push distance
        if (pushAmount > this.maxPushDistance) {
            pushAmount = this.maxPushDistance;
        }
        
        // Apply smooth factor nếu enabled
        if (this.useSmoothResolution) {
            pushAmount *= this.smoothFactor;
        }
        
        // Split push amount cho 2 items (mỗi item 50%)
        let halfPush = pushAmount * 0.5;
        
        // Đẩy itemA ra theo hướng dir
        let posA = itemA.getPosition();
        posA.add3f(dir.x * halfPush, dir.y * halfPush, dir.z * halfPush);
        itemA.setPosition(posA);
        
        // Đẩy itemB ra ngược lại
        let posB = itemB.getPosition();
        posB.add3f(-dir.x * halfPush, -dir.y * halfPush, -dir.z * halfPush);
        itemB.setPosition(posB);
        
        // ⚠️ QUAN TRỌNG: Update lại trong octree
        this.updateItemInOctree(itemA);
        this.updateItemInOctree(itemB);
        
        if (this.enableDebug) {
            console.log(`[Collision] Push: ${pushAmount.toFixed(3)} (dist: ${dist.toFixed(3)})`);
        }
    }
    
    /**
     * Callback khi có va chạm - override method này để custom logic
     */
    protected onItemCollision(itemA: Object3D, itemB: Object3D, data: any) {
        // Default: không làm gì
        // Override trong class con để thêm logic:
        // - Apply force
        // - Play sound
        // - Spawn effect
        // - etc.
    }
    
    // ============================================
    // PUBLIC API
    // ============================================
    
    /**
     * Thêm item vào hệ thống collision
     */
    public addItem(item: Object3D) {
        if (this.items.indexOf(item) !== -1) return;
        
        this.items.push(item);
        this.world.insert(item);
        this.movingItems.add(item);
        
        if (this.enableDebug) {
            console.log(`[ItemCollisionManager] Added item: ${item.node.name}`);
        }
    }
    
    /**
     * Xóa item khỏi hệ thống collision
     */
    public removeItem(item: Object3D, destroy: boolean = false) {
        let idx = this.items.indexOf(item);
        if (idx !== -1) {
            this.items.splice(idx, 1);
        }
        
        this.movingItems.delete(item);
        this.world.remove(item, destroy);
        
        if (this.enableDebug) {
            console.log(`[ItemCollisionManager] Removed item: ${item.node.name}`);
        }
    }
    
    /**
     * Đánh dấu item đang di chuyển (cần check collision)
     */
    public markItemMoving(item: Object3D) {
        this.movingItems.add(item);
    }
    
    /**
     * Đánh dấu item dừng lại (không cần check collision)
     */
    public markItemStatic(item: Object3D) {
        this.movingItems.delete(item);
    }
    
    /**
     * Update item trong octree sau khi thay đổi position
     */
    public updateItemInOctree(item: Object3D) {
        this.world.remove(item, false); // false = không clear data
        this.world.insert(item);
    }
    
    /**
     * Move item và tự động update octree
     */
    public moveItem(item: Object3D, newPos: Vec3) {
        item.setPosition(newPos);
        this.updateItemInOctree(item);
        this.markItemMoving(item);
    }
    
    /**
     * Get tất cả items
     */
    public getAllItems(): Array<Object3D> {
        return this.items;
    }
    
    /**
     * Get items đang di chuyển
     */
    public getMovingItems(): Array<Object3D> {
        return Array.from(this.movingItems);
    }
}