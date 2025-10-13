import { _decorator, Component, Node } from 'cc';
import { Box } from '../Box';
const { ccclass, property } = _decorator;

@ccclass('ContainSlot')
export class ContainSlot extends Component {
    //#region Field
    @property(Box)
    public box: Box | null = null;
    //#endregion

    //#region Property
    public get Box(): Box | null {
        return this.box;
    }
    public set Box(value: Box | null) {
        this.box = value;
    }
    
    //#endregion

    start() {

    }

    update(deltaTime: number) {
        
    }
}


