import { _decorator, Component, Node, Vec3, BoxCollider } from 'cc';
import { ShelfSlot } from '../Component/Container/ShelfSlot';
const { ccclass, property, executeInEditMode } = _decorator;

@ccclass('GridHozirontal')
@executeInEditMode(true)
export class GridHozirontal extends Component {
    @property(Number)
    spacing: number = 10; // Khoảng cách giữa các phần tử

    @property(Number)
    paddingLeft: number = 0; // Khoảng cách từ mép trái

    @property(Number)
    paddingRight: number = 0; // Khoảng cách từ mép phải

    @property(Boolean)
    alignCenter: boolean = true; // Căn giữa các phần tử

    @property(Boolean)
    autoArrangeOnStart: boolean = true; // Tự động căn chỉnh khi khởi tạo
    
    private _arrangeFlag: boolean = false;
    
    @property({
        tooltip: "Nhấn để căn chỉnh layout ngay lập tức (hoạt động cả trong Editor)"
    })
    public set ArrangeNow(value: boolean) {
        if (value && !this._arrangeFlag) {
            this._arrangeFlag = true;
            this.arrangeChildren();
            console.log("[GridHorizontal] Layout đã được căn chỉnh!");
        }
        this._arrangeFlag = false;
    }
    
    public get ArrangeNow(): boolean {
        return false; // Luôn trả về false để button có thể được nhấn lại
    }

    private _totalWidth: number = 0; // Tổng chiều rộng của container
    private _childrenWidths: number[] = []; // Mảng lưu chiều rộng của các node con
    
    @property(Number)
    containerWidth: number = 100; // Chiều rộng container cho 3D nodes

    start() {
        // Chỉ tự động arrange khi chạy game, không phải trong editor
        if (this.autoArrangeOnStart) {
            this.arrangeChildren();
        }
    }

    /**
     * Phương thức công khai để căn chỉnh các node con
     */
    public arrangeChildren(): void {
        if (!this.node || this.node.children.length === 0) return;

        this._calculateSizes();
        this._arrangeChildrenHorizontally();
    }

    /**
     * Tính toán kích thước tổng và kích thước của từng phần tử cho 3D nodes có ShelfSlot
     */
    private _calculateSizes(): void {
        this._totalWidth = this.containerWidth - this.paddingLeft - this.paddingRight;
        this._childrenWidths = [];

        // Tính toán chiều rộng của từng node con 3D có ShelfSlot
        let visibleChildrenCount = 0;
        for (let i = 0; i < this.node.children.length; i++) {
            const child = this.node.children[i];
            
            // Chỉ xử lý node active và có component ShelfSlot
            if (!child.active) continue;
            
            const shelfSlot = child.getComponent(ShelfSlot);
            if (!shelfSlot) continue;

            // Lấy kích thước từ BoxCollider hoặc sử dụng scale
            const boxCollider = child.getComponent(BoxCollider);
            let childWidth = 10; // Default width
            
            if (boxCollider) {
                childWidth = boxCollider.size.x * child.scale.x;
            } else {
                // Fallback: sử dụng scale làm kích thước
                childWidth = 1;
            }
            
            this._childrenWidths.push(childWidth);
            visibleChildrenCount++;
        }

        // Nếu không có phần tử nào hiển thị, thoát
        if (visibleChildrenCount === 0) return;
    }

    /**
     * Căn chỉnh các node con có ShelfSlot theo chiều ngang
     */
    private _arrangeChildrenHorizontally(): void {
        // Lọc các node con có ShelfSlot và đang active
        const validChildren = this.node.children.filter(child => 
            child.active && child.getComponent(ShelfSlot)
        );
        
        if (validChildren.length === 0) return;

        // Tính tổng chiều rộng của tất cả các phần tử và khoảng cách
        let totalChildrenWidth = 0;
        for (const width of this._childrenWidths) {
            totalChildrenWidth += width;
        }

        // Khoảng cách giữa các phần tử
        const totalSpacingWidth = this.spacing * (validChildren.length - 1);

        // Tính khoảng cách bắt đầu từ mép trái
        let startX: number;
        if (this.alignCenter) {
            // Nếu căn giữa, tính toán vị trí bắt đầu để căn giữa tất cả phần tử
            startX = -totalChildrenWidth / 2 - totalSpacingWidth / 2;
        } else {
            // Nếu không căn giữa, bắt đầu từ mép trái + padding
            startX = -this._totalWidth / 2 + this.paddingLeft;
        }

        // Áp dụng vị trí cho mỗi node con có ShelfSlot
        let currentX = startX;
        let validIndex = 0;
        
        for (let i = 0; i < this.node.children.length; i++) {
            const child = this.node.children[i];
            
            // Chỉ xử lý node active và có ShelfSlot
            if (!child.active) continue;
            
            const shelfSlot = child.getComponent(ShelfSlot);
            if (!shelfSlot) continue;

            const childWidth = this._childrenWidths[validIndex];
            
            // Tính vị trí X cho phần tử hiện tại
            if (validIndex > 0) {
                currentX += this.spacing;
            }
            
            // Cập nhật vị trí của node con
            const childPos = child.position;
            child.setPosition(new Vec3(currentX + childWidth / 2, childPos.y, childPos.z));
            
            // Cập nhật vị trí X cho phần tử tiếp theo
            currentX += childWidth;
            validIndex++;
        }
    }

    /**
     * Thêm node con mới và cập nhật vị trí
     * @param child Node con cần thêm vào
     */
    public addChild(child: Node): void {
        if (!child) return;
        
        this.node.addChild(child);
        this.arrangeChildren();
    }

    /**
     * Xóa node con và cập nhật vị trí
     * @param child Node con cần xóa
     */
    public removeChild(child: Node): void {
        if (!child) return;
        
        this.node.removeChild(child);
        this.arrangeChildren();
    }

    /**
     * Cập nhật vị trí khi thay đổi kích thước container
     * @param newWidth Chiều rộng mới
     */
    public updateContainerWidth(newWidth: number): void {
        this.containerWidth = newWidth;
        this.arrangeChildren();
    }
    
}


