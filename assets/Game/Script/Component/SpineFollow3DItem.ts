import { _decorator, Component, Node, Camera, Vec3, UITransform } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'SpineFollow3DItem' )
export class SpineFollow3DItem extends Component
{
    @property( Node )
    target3DItem: Node = null!; // Item 3D cần follow

    @property( Camera )
    gameCamera: Camera = null!; // Camera chính của game

    @property( Node )
    uiCanvas: Node = null!; // Canvas chứa Spine animation

    @property( Vec3 )
    offset3D: Vec3 = new Vec3( 0, 1, 0 ); // Offset trong world space (ví dụ: cao hơn item 1 unit)

    @property( Vec3 )
    offset2D: Vec3 = new Vec3( 0, 50, 0 ); // Offset trong UI space (pixel)

    private uiTransform: UITransform = null!;
    private tempVec3 = new Vec3();

    protected onLoad (): void
    {
        this.uiTransform = this.node.getComponent( UITransform );
        if ( !this.uiTransform )
        {
            console.error( 'SpineFollow3DItem: Node cần có UITransform component!' );
        }
    }

    protected lateUpdate (): void
    {
        if ( !this.target3DItem || !this.gameCamera || !this.uiCanvas )
        {
            return;
        }

        // Tính toán vị trí top của item 3D trong world space
        const worldPos = new Vec3();
        Vec3.add( worldPos, this.target3DItem.worldPosition, this.offset3D );

        // Chuyển đổi từ world space sang screen space
        const screenPos = new Vec3();
        this.gameCamera.worldToScreen( screenPos, worldPos );

        // Chuyển đổi từ screen space sang UI space
        const uiPos = new Vec3();
        const canvasUITransform = this.uiCanvas.getComponent( UITransform );
        if ( !canvasUITransform )
        {
            console.error( 'SpineFollow3DItem: UI Canvas cần có UITransform component!' );
            return;
        }

        canvasUITransform.convertToNodeSpaceAR(
            new Vec3( screenPos.x, screenPos.y, 0 ),
            uiPos
        );

        // Áp dụng offset 2D và set vị trí
        Vec3.add( uiPos, uiPos, this.offset2D );
        this.node.setPosition( uiPos );
    }
}

