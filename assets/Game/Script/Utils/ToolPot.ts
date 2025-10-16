import { _decorator, Component, Node, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'ToolPot' )
export class ToolPot extends Component
{
    @property( {
        displayName: "Radius",
        tooltip: "Bán kính đường tròn để sắp xếp các node con"
    } )
    public radius: number = 100;


    public autoArrangeOnStart: boolean = true;
    @property()
    public set ArrangeNow ( value: boolean )
    {
        this.updateRadius(this.radius);
        this.autoArrangeOnStart = false;
    }

    public get ArrangeNow (): boolean
    {
        return false; // Luôn trả về false để button có thể được nhấn lại
    }

    /**
     * Lấy tất cả các node con đang active
     * @returns Mảng các node con đang active
     */
 
    public getActiveChildren (): Node[]
    {
        const activeChildren: Node[] = [];

        for ( let i = 0; i < this.node.children.length; i++ )
        {
            const child = this.node.children[ i ];
            if ( child.active )
            {
                activeChildren.push( child );
            }
        }

        return activeChildren;
    }

    /**
     * Sắp xếp các node con đang active theo hình tròn xung quanh node trung tâm
     * Các node con sẽ được xoay để trục Z hướng vào tâm
     * @param customRadius Bán kính tùy chỉnh (optional)
     */
    public arrangeChildrenInCircle ( customRadius?: number ): void
    {
        const activeChildren = this.getActiveChildren();
        const childCount = activeChildren.length;

        if ( childCount === 0 )
        {
            console.warn( "ToolPot: Không có node con nào đang active để sắp xếp" );
            return;
        }

        const useRadius = customRadius !== undefined ? customRadius : this.radius;
        const angleStep = ( 2 * Math.PI ) / childCount; // Góc giữa các node con

        // Sắp xếp từng node con theo vị trí trên đường tròn
        for ( let i = 0; i < childCount; i++ )
        {
            const angle = i * angleStep;
            const x = Math.cos( angle ) * useRadius;
            const z = Math.sin( angle ) * useRadius;

            // Giữ nguyên y coordinate, chỉ thay đổi x và z
            const currentPos = activeChildren[ i ].position;
            activeChildren[ i ].setPosition( new Vec3( x, currentPos.y, z ) );

            // Tính toán rotation để trục Z hướng vào tâm
            // Vector từ node con về tâm (0,0,0)
            const directionToCenter = new Vec3( -x, 0, -z ).normalize();
            
            // Tính góc Y rotation để trục Z hướng vào tâm
            // Trục Z local sẽ hướng về phía tâm
            const rotationY = Math.atan2( directionToCenter.x, directionToCenter.z );
            const rotationYDegrees = rotationY * ( 180 / Math.PI );
            
            // Áp dụng rotation, giữ nguyên X và Z rotation hiện tại
            const currentRotation = activeChildren[ i ].eulerAngles;
            activeChildren[ i ].setRotationFromEuler( currentRotation.x, rotationYDegrees, currentRotation.z );
        }

        console.log( `ToolPot: Đã sắp xếp ${ childCount } node con theo hình tròn với bán kính ${ useRadius }, trục Z hướng vào tâm` );
    }

    /**
     * Sắp xếp lại các node con với bán kính mới
     * @param newRadius Bán kính mới
     */
    public updateRadius ( newRadius: number ): void
    {
        this.radius = newRadius;
        this.arrangeChildrenInCircle();
    }

    /**
     * Test method để verify logic hoạt động
     */
    public testArrangement (): void
    {
        console.log( "=== ToolPot Test ===" );
        console.log( `Node trung tâm: ${ this.node.name }` );
        console.log( `Bán kính hiện tại: ${ this.radius }` );

        const activeChildren = this.getActiveChildren();
        console.log( `Số node con đang active: ${ activeChildren.length }` );

        activeChildren.forEach( ( child, index ) =>
        {
            console.log( `Node ${ index }: ${ child.name } - Position: (${ child.position.x.toFixed( 2 ) }, ${ child.position.y.toFixed( 2 ) }, ${ child.position.z.toFixed( 2 ) })` );
        } );

        console.log( "===================" );
    }
}


