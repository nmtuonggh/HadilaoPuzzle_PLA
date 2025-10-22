import { _decorator, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'UIManager' )
export class UIManager extends Component
{
    @property( Node )
    loseUI: Node = null!;
    @property( Node )
    winUI: Node = null!;

    public showLoseUI (): void
    {
        this.loseUI.active = true;
    }

    public showWinUI (): void
    {
        this.winUI.active = true;
    }
}


