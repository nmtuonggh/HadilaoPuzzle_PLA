import { _decorator, Component, Node, repeat, Size, tween, UIOpacity, UITransform, Widget, screen } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('TweenOpacity')
export class TweenOpacity extends Component {
    @property
    duration : number = 0.5;
    @property
    loop : boolean = false;

    @property()
    startOpacity : number = 0;
    @property()
    endOpacity : number = 255;

    protected onEnable(): void {
        this.ActionTween();
    }
    ActionTween(){
       
        if(this.loop){
            tween(this.node.getComponent(UIOpacity))
            .set( {opacity: this.startOpacity})
            .to(this.duration, {opacity: this.endOpacity} , {easing: "smooth"})
            .to(this.duration, {opacity: this.startOpacity} , {easing: "smooth"})
            .union()
            .repeatForever()
            .start();
        }else{
            tween(this.node.getComponent(UIOpacity))
            .set( {opacity: this.startOpacity})
            .to(this.duration, {opacity: this.endOpacity} , {easing: "smooth"})
            .start();
        }
        
    }
}


