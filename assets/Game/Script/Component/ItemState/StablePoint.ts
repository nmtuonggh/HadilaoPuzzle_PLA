import { _decorator, Component, log, Node, Vec3, math, Enum } from 'cc';
import { FloatingItem } from './FloatingItem';
import { GameConfig } from '../../Core/GameConfig';
const { ccclass, property } = _decorator;

// Enum để định nghĩa trạng thái của object trong nước
enum EState
{
    Above = 0,  // Trên mặt nước
    Plane = 1,  // Trên mặt nước (surface)
    Below = 2   // Dưới nước
}

Enum( EState );

@ccclass( 'StablePoint' )
export class StablePoint extends Component
{
    //#region Field
    @property
    public radius: number = 1;

    private floatingItem: FloatingItem;

    @property( { type: Enum( EState ) } )
    public state: EState = EState.Above;

    // Boiling throttle settings
    @property( {
        tooltip: 'Bật/tắt giới hạn tần suất thực thi boiling force'
    } )
    public enableBoilingThrottle: boolean = true;

    @property( {
        tooltip: 'Xác suất thực thi boiling force mỗi frame (0.007 = 0.7% cho chuyển động tự nhiên)',
        range: [0, 1, 0.001]
    } )
    public boilingExecutionChance: number = 0.007;

    //#endregion

    //#region CC Method
    protected start (): void
    {
        this.floatingItem = this.node.parent.getComponent( FloatingItem );
    }

    //#endregion

    //#region Method
    //#region HandlePhysics
    public handlePhysics ( delta: number ): void
    {
        this.checkWaterStatus();

        // Áp dụng hiệu ứng sôi nồi lẩu khi trong nước
        switch ( this.state )
        {
            case EState.Below:
                this.applyArchimedesForce();
                //log("Below");
                break;
            case EState.Plane:
                this.applyBoilingForce();
                //log("Plane");
                break;
            case EState.Above:
                this.applyGravity();
                //log("Above");
                break;
            default:
                throw new Error( 'Invalid EState value' );
        }
    }

    //#endregion

    //#region CheckWaterStatus
    private checkWaterStatus (): void
    {
        const y = this.getY();
        const waterLevel = GameConfig.WATER_LEVEL;

        if ( y - this.radius > waterLevel )
        {
            this.state = EState.Above;
        }
        else if ( y + this.radius < waterLevel )
        {
            this.state = EState.Below;
        }
        else
        {
            this.state = EState.Plane;
        }
    }

    //#endregion

    //#region ApplyBoilingForce
    public applyBoilingForce (): void
    {
        // // Kiểm tra throttle: chỉ thực thi với xác suất boilingExecutionChance
        // if ( this.enableBoilingThrottle )
        // {
        //     if ( Math.random() > this.boilingExecutionChance )
        //     {
        //         return; // Skip execution
        //     }
        // }

        // Tạo vector ngẫu nhiên trong hình cầu đơn vị (tương đương UnityEngine.Random.insideUnitSphere)
        const forceDir = new Vec3(
            ( Math.random() - 0.5 ) * 2,
            1, // Đặt y = 1 như trong Unity
            ( Math.random() - 0.5 ) * 2
        );
        // Normalize vector để đảm bảo độ lớn phù hợp
        forceDir.normalize();
        // Áp dụng lực với độ lớn 6 (tương đương forceDir * 6)
        const force = forceDir.multiplyScalar( GameConfig.BOILING_FORCE_MULTIPLIER );
        // Áp dụng lực tại vị trí position
        this.floatingItem.addForce( this.node.position, force );
        //log("Boiling");
    }

    //#endregion

    //#region ApplyArchimedesForce
    public applyArchimedesForce (): void
    {
        const waterLevel = GameConfig.WATER_LEVEL;
        const yPos = this.getY();

        // Tính toán mức độ ngập nước
        const objectBottom = yPos - this.radius;
        const objectTop = yPos + this.radius;

        // Kiểm tra nếu object hoàn toàn trên mặt nước
        if ( objectBottom >= waterLevel )
        {
            return; // Không có lực đẩy
        }

        // Tính phần chìm trong nước
        let submergedHeight: number;
        if ( objectTop <= waterLevel )
        {
            // Hoàn toàn chìm
            submergedHeight = 2.0 * this.radius;
        } else
        {
            // Một phần chìm
            submergedHeight = waterLevel - objectBottom;
        }

        // Tính tỷ lệ ngập nước (0-1)
        const submersionRatio = math.clamp01( submergedHeight / ( 2.0 * this.radius ) );

        // Áp dụng lực Archimedes với tỷ lệ ngập nước
        const buoyantForce = new Vec3( 0, GameConfig.ARCHIMEDES_FORCE_MULTIPLIER * submersionRatio, 0 );
        this.floatingItem.addForce( this.node.position, buoyantForce );
    }

    //#endregion

    //#region ApplyGravity
    private applyGravity (): void
    {
        const rb = this.floatingItem?.RigidBody;
        if ( rb && rb.useGravity )
        {
            return; // Đã dùng gravity thật của rigidbody
        }

        const gravityForce = new Vec3( 0, - GameConfig.GRAVITY_MULTIPLIER, 0 );
        this.floatingItem.addForce( this.node.position, gravityForce );
    }
    //#endregion

    public getY (): number
    {
        //trả về độ lệch giữa stable point và floating node
        return this.node.getWorldPosition().y;
    }
}


