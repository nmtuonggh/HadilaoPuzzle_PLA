import { _decorator, Component, Node, Vec3, tween } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'TutorialController' )
export class TutorialController extends Component
{
    static Instance: TutorialController = null!;
    @property( Node )
    handNode: Node = null!;
    @property( Node )
    circleNode: Node = null!;
    @property( Node )
    labelNode: Node = null!;

    // Lưu vị trí ban đầu của handNode
    private initialHandPosition: Vec3 = new Vec3();
    
    // Offset để tween
    @property( Vec3 )
    handOffset: Vec3 = new Vec3( -5, 0, -2 );

    disableAllTutoNode ()
    {
        this.handNode.active = false;
        this.circleNode.active = false;
        this.labelNode.active = false;
    }

    protected onLoad (): void
    {
        TutorialController.Instance = this;
        
        // Lưu vị trí ban đầu của handNode
        if ( this.handNode )
        {
            this.initialHandPosition = this.handNode.position.clone();
            console.log( '[TutorialController] Saved initial hand position:', this.initialHandPosition );
        }
    }

    protected start (): void
    {
        this.tweenHandTuto();
    }

    tweenHandTuto ()
    {
        // Tính vị trí bắt đầu (vị trí ban đầu + offset)
        const endPos = this.initialHandPosition.clone().add( this.handOffset );
        // Vị trí kết thúc (vị trí ban đầu)
        const startPos = this.initialHandPosition.clone();

        // Set vị trí bắt đầu
        this.handNode.setPosition( startPos );

        // Tween lặp vô hạn
        tween( this.handNode )
            .to( 0.5, { position: endPos } )
            .to( 0.5, { position: startPos } )
            .union()
            .repeatForever()
            .start();
    }
}


