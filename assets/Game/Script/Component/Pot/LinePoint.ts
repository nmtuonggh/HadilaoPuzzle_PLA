import { _decorator, Component, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass( 'LinePoint' )
export class LinePoint extends Component
{
    @property(Node)
    public below: Node | null = null;
    @property(Node)
    public floating: Node | null = null;
}


