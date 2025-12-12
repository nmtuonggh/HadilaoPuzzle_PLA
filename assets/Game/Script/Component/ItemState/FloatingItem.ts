import { _decorator, Component, Node, RigidBody, Vec3 } from 'cc';
import { StablePoint } from './StablePoint';
import { GameConfig } from '../../Core/GameConfig';
const { ccclass, property } = _decorator;

@ccclass( 'FloatingItem' )
export class FloatingItem extends Component
{
    //#region Field
    @property( [ StablePoint ] )
    public stablePoints: StablePoint[] = [];

    @property( { tooltip: 'Giới hạn chiều cao tối đa (tùy chọn)' } )
    public enableHeightLimit: boolean = false;

    @property( { tooltip: 'Chiều cao tối đa cho item khi giới hạn bật' } )
    public maxHeight: number = 0.6;

    private rigidbody: RigidBody | null = null;
    //#endregion
  
    //#region Property
    public get RigidBody (): RigidBody
    {
        return this.rigidbody;
    }
    //#endregion

    //#region Method
    protected onLoad (): void
    {
        this.stablePoints = [];
        this.rigidbody = this.getComponent( RigidBody );
        this.node.getComponentsInChildren( StablePoint ).forEach( ( stablePoint ) =>
        {
            this.stablePoints.push( stablePoint );
        } );

        this.rigidbody.allowSleep = false;
    }

    update ( delta: number ): void
    {
        if ( !this.rigidbody || !this.rigidbody.isValid )
        {
            this.enabled = false;
            return;
        }

        this.handlePhysics( delta );
        this.limitVelocity();
        this.limitAngularVelocity();
        this.limitHeight();
    }

    public addForce ( localPosition: Vec3, force: Vec3 ): void
    {
        if ( !this.rigidbody || !this.rigidbody.isValid ) return;
        // Chuyển đổi position từ local space sang world space như Unity TransformPoint
        const worldPosition = new Vec3();
        Vec3.transformMat4( worldPosition, localPosition, this.node.getWorldMatrix() );
        // Áp dụng lực tại vị trí cụ thể
        this.rigidbody.applyForce( force, worldPosition );
    }

    handlePhysics ( delta: number ): void
    {
        this.stablePoints.forEach( ( stablePoint ) =>
        {
            stablePoint.handlePhysics( delta );
        } );
    }

    //#region LimitVelocity
    limitVelocity (): void
    {
        // Giới hạn vận tốc để tránh dao động quá mạnh
        const currentVelocity = new Vec3();
        this.rigidbody.getLinearVelocity( currentVelocity );
        const velocityMagnitude = currentVelocity.length();

        if ( velocityMagnitude > GameConfig.MAX_VELOCITY )
        {
            // Normalize velocity và nhân với maxVelocity
            const normalizedVelocity = currentVelocity.clone().normalize();
            const limitedVelocity = normalizedVelocity.multiplyScalar( GameConfig.MAX_VELOCITY );
            this.rigidbody.setLinearVelocity( limitedVelocity );
        }
    }

    //#region LimitAngularVelocity
    limitAngularVelocity (): void
    {
        // Giới hạn vận tốc góc để tránh xoay quá nhanh
        const currentAngularVelocity = new Vec3();
        this.rigidbody.getAngularVelocity( currentAngularVelocity );
        const angularVelocityMagnitude = currentAngularVelocity.length();

        if ( angularVelocityMagnitude > GameConfig.MAX_ANGULAR_VELOCITY )
        {
            // Normalize angular velocity và nhân với maxAngularVelocity
            const normalizedAngularVelocity = currentAngularVelocity.clone().normalize();
            const limitedAngularVelocity = normalizedAngularVelocity.multiplyScalar( GameConfig.MAX_ANGULAR_VELOCITY );
            this.rigidbody.setAngularVelocity( limitedAngularVelocity );
        }
    }

    limitHeight (): void
    {
        if ( !this.enableHeightLimit || !this.rigidbody || !this.rigidbody.isValid )
        {
            return;
        }

        const pos = this.node.getWorldPosition();
        if ( pos.y <= this.maxHeight )
        {
            return;
        }

        const velocity = new Vec3();
        this.rigidbody.getLinearVelocity( velocity );
        velocity.y = Math.min( velocity.y, 0 );
        this.rigidbody.setLinearVelocity( velocity );
    }
}


