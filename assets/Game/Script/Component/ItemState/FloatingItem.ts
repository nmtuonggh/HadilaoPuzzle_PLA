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

    private rigidbody: RigidBody;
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
        this.handlePhysics();
        this.limitVelocity();
        this.limitAngularVelocity();
    }

    public addForce ( position: Vec3, force: Vec3 ): void
    {
        // Chuyển đổi position từ local space sang world space
        const worldPosition = this.node.getWorldPosition().add( position );
        // Áp dụng lực tại vị trí cụ thể
        this.rigidbody.applyForce( force, worldPosition );
    }

    handlePhysics (): void
    {
        this.stablePoints.forEach( ( stablePoint ) =>
        {
            stablePoint.handlePhysics();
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
}


