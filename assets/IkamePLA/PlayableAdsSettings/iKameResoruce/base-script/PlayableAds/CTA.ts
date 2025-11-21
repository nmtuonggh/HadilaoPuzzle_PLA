import { _decorator, Color, Component, Label, Node, RichText, Sprite, Vec3 } from 'cc';
import { PlayableAdsSetting } from '../Manager/PlayableAdsSetting';
const { ccclass, property } = _decorator;

@ccclass('CTA')
export class CTA extends Component {

    @property({type : Sprite})
    background : Sprite;

    @property ({type : Label})
    label : Label;

    @property({type : RichText})
    richText : RichText;

    @property
    stateDefault : boolean = false;



    start() {
        var playableAdsSetting = PlayableAdsSetting.instance;
        if(!playableAdsSetting.canGetValue) return;
        var CTA_State = playableAdsSetting.getCTAState();
        if(CTA_State != ""){ 

            var CTA_Color = playableAdsSetting.getCTAColor();
            var CTA_Type = playableAdsSetting.getCTAType();
            var CTA_Text = playableAdsSetting.getCTAText();
            var CTA_Size = playableAdsSetting.getCTASize();
            var CTA_Height = playableAdsSetting.getCTAHeight();
            var CTA_BackgroundColor = playableAdsSetting.getCTABackgroundColor();
            var CTA_OutlineState = playableAdsSetting.getCTAOutlineState();
            var CTA_OutlineColor = playableAdsSetting.getCTAOutlineColor();
            var CTA_OutlineWidth = playableAdsSetting.getCTAOutlineWidth();

            var position = playableAdsSetting.getLevelPosition().replace(/[()]/g, "").split(",");
            this.node.active = CTA_State == "enabled" ? true : false;
            this.node.position = new Vec3(parseFloat(position[0]),parseFloat(position[1]),parseFloat(position[2]));


            switch(CTA_Type){
                case "label":
                    if(this.label != null){
                        this.label.node.active = true;
                        this.label.string = CTA_Text;
                        this.label.fontSize = parseFloat(CTA_Size);
                        this.label.lineHeight = parseFloat(CTA_Height);

                        Color.fromHEX(this.label.color,CTA_Color.toString());

                        var color :Color = new Color(0,0,0,0);
                        color = Color.fromHEX(color,CTA_BackgroundColor.toString());
                        this.background.color = color;
                        this.label.enableOutline = CTA_OutlineState == "enabled" ? true : false;
                        if(this.label.enableOutline){
                            Color.fromHEX(this.label.outlineColor,CTA_OutlineColor.toString());
                            this.label.outlineWidth = parseFloat(CTA_OutlineWidth);
                        }
                    }
                break;
                case "richText":
                    if(this.richText != null){
                        this.richText.node.active = true;
                        this.richText.string = CTA_Text;
                        this.richText.fontSize = parseFloat(CTA_Size);

                        var color :Color = new Color(0,0,0,0);
                        color = Color.fromHEX(color,CTA_BackgroundColor.toString());
                        this.background.color = color;
                    }
                break;
            
            }      
        }else{
            this.node.active = this.stateDefault;
        }
    }
}


