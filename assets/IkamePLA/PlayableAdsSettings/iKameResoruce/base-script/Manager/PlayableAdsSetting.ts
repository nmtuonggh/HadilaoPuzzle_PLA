import { _decorator, Component, Node } from 'cc';
import crypto from 'crypto-js';

const { ccclass, property } = _decorator;

// Interface cho cấu hình playableAdsSettings
interface PlayableAdsSettings
{
    mechanic: {
        position: string;
        state: string;
        content: string;
    };
    level: {
        content: string;
        position: string;
        scale: string;
    };
    cta: {
        state: string;
        type: string;
        size: string;
        height: string;
        color: string;
        text: string;
        backgroundColor: string;
        outline: {
            state: string;
            color: string;
            width: string;
        };
        position: string;
    };
    sound: {
        music: {
            state: string;
            volume: string;
        };
        sound: {
            state: string;
            volume: string;
        };
    };
    tutorial: {
        state: string;
        type: string;
    };
    customize?: {
        difficultCurve: string;
        numberSlot: string;
        offsetSlot: string;
        dragonNormalSpeed: string;
        dragonWarningSpeed: string;
        color: {
            Color_0: string;
            Color_1: string;
            Color_2: string;
            Color_3: string;
            Color_4: string;
            Color_5: string;
            Color_6: string;
            Color_7: string;
        };
    }
}

@ccclass( 'PlayableAdsSetting' )
export class PlayableAdsSetting extends Component
{

    static instance: PlayableAdsSetting = null;
    currentPlayableAdsSettings: PlayableAdsSettings = {} as PlayableAdsSettings;

    //#region Properties
    @property()
    testingMode: boolean = false;
    @property( { type: String } )
    levelContent: string = '';
    canGetValue: boolean = false;
    //#endregion

    //#region LOAD JSON AND DECRYPT
    privateKey: string = "GFFJrhjdf234dsfkgfkwnfsdmi";

    protected onLoad (): void
    {
        PlayableAdsSetting.instance = this;
        try
        {
            var dataText = window[ 'jsonData' ];
            if ( !dataText )
            {
                this.resetToDefault();
                return;
            }
            const dataJSON = JSON.parse( crypto.AES.decrypt( dataText, this.privateKey ).toString( crypto.enc.Utf8 ) );
            this.updateSettings( dataJSON );
            this.canGetValue = true;
        } catch ( error )
        {
            this.resetToDefault();
        }
    }

    updateSettings ( json: any ): void
    {
        try
        {
            this.currentPlayableAdsSettings = this.fromJSON( json );
        } catch ( error )
        {
            console.error( "Failed to update settings:", error );
            throw error;
        }
    }

    private fromJSON ( json: any ): PlayableAdsSettings
    {
        var dataPASetting: PlayableAdsSettings = new Object() as PlayableAdsSettings;
        let parsedJson = json;
        if ( typeof json === 'string' )
        {
            try
            {
                parsedJson = JSON.parse( json );
            } catch ( error )
            {
                console.error( 'Failed to parse JSON string:', error );
                throw new Error( 'Invalid JSON string' );
            }
        }
        if ( typeof parsedJson !== 'object' || parsedJson === null )
        {
            throw new Error( 'Invalid JSON data' );
        }

        if ( parsedJson.cta )
        {
            dataPASetting[ 'cta' ] = {
                state: parsedJson.cta.state || '',
                type: parsedJson.cta.type || '',
                size: parsedJson.cta.size || '',
                height: parsedJson.cta.height || '',
                color: parsedJson.cta.color || '',
                text: parsedJson.cta.text || '',
                backgroundColor: parsedJson.cta.backgroundColor || '',
                outline: {
                    state: parsedJson.cta.outline?.state || '',
                    color: parsedJson.cta.outline?.color || '',
                    width: parsedJson.cta.outline?.width || ''
                },
                position: parsedJson.cta.position || ''
            };
        }

        if ( parsedJson.sound )
        {
            dataPASetting[ 'sound' ] = {
                music: {
                    state: parsedJson.sound.music?.state || '',
                    volume: parsedJson.sound.music?.volume || ''
                },
                sound: {
                    state: parsedJson.sound.sound?.state || '',
                    volume: parsedJson.sound.sound?.volume || ''
                }
            };
        }

        if ( parsedJson.tutorial )
        {
            dataPASetting[ 'tutorial' ] = {
                state: parsedJson.tutorial.state || '',
                type: parsedJson.tutorial.type || ''
            };
        }

        if ( parsedJson.mechanic )
        {
            dataPASetting[ 'mechanic' ] = {
                position: parsedJson.mechanic.position || '',
                state: parsedJson.mechanic.state || '',
                content: parsedJson.mechanic.content || ''
            };
        }

        if ( parsedJson.level )
        {
            dataPASetting[ 'level' ] = {
                content: parsedJson.level.content || '',
                position: parsedJson.level.position || '',
                scale: parsedJson.level.scale || ''
            };
        }

        if ( parsedJson.customize )
        {
            dataPASetting[ 'customize' ] = {
                difficultCurve: parsedJson.customize.difficultCurve || '',
                numberSlot: parsedJson.customize.numberSlot || '',
                offsetSlot: parsedJson.customize.offsetSlot || '',
                dragonNormalSpeed: parsedJson.customize.dragonNormalSpeed || '',
                dragonWarningSpeed: parsedJson.customize.dragonWarningSpeed || '',
                color: {
                    Color_0: parsedJson.customize.color?.Color_0 || '',
                    Color_1: parsedJson.customize.color?.Color_1 || '',
                    Color_2: parsedJson.customize.color?.Color_2 || '',
                    Color_3: parsedJson.customize.color?.Color_3 || '',
                    Color_4: parsedJson.customize.color?.Color_4 || '',
                    Color_5: parsedJson.customize.color?.Color_5 || '',
                    Color_6: parsedJson.customize.color?.Color_6 || '',
                    Color_7: parsedJson.customize.color?.Color_7 || ''
                }
            };
        }

        return dataPASetting;
    }
    //#endregion

    //#region Playable Ads Settings Methods Getter

    //#region CTA Methods
    getCTAState (): string
    {
        return this.currentPlayableAdsSettings?.cta?.state || '';
    }

    getCTAType (): string
    {
        return this.currentPlayableAdsSettings?.cta?.type || '';
    }

    getCTASize (): string
    {
        return this.currentPlayableAdsSettings?.cta?.size || '';
    }

    getCTAHeight (): string
    {
        return this.currentPlayableAdsSettings?.cta?.height || '';
    }

    getCTAColor (): string
    {
        return this.currentPlayableAdsSettings?.cta?.color || '';
    }

    getCTAText (): string
    {
        return this.currentPlayableAdsSettings?.cta?.text || '';
    }

    getCTAPosition (): string
    {
        return this.currentPlayableAdsSettings?.cta?.position || '';
    }

    getCTABackgroundColor (): string
    {
        return this.currentPlayableAdsSettings?.cta?.backgroundColor || '';
    }

    getCTAOutlineState (): string
    {
        return this.currentPlayableAdsSettings?.cta?.outline?.state || '';
    }

    getCTAOutlineColor (): string
    {
        return this.currentPlayableAdsSettings?.cta?.outline?.color || '';
    }

    getCTAOutlineWidth (): string
    {
        return this.currentPlayableAdsSettings?.cta?.outline?.width || '';
    }
    //#endregion

    //#region Level Methods
    getLevelContent (): any
    {
        if ( !this.testingMode )
        {
            return this.currentPlayableAdsSettings?.level?.content || '';
        } else
        {
            return this.levelContent;
        }
    }

    getLevelPosition (): string
    {
        return this.currentPlayableAdsSettings?.level?.position || '';
    }

    getLevelScale (): string
    {
        return this.currentPlayableAdsSettings?.level?.scale || '';
    }

    /* TEMPLATE LEVEL
        var playableAdsSetting = PlayableAdsSetting.instance;
    
        if(playableAdsSetting.testingMode){
            // #region  FOR TESTING
            var levelContent = playableAdsSetting.getLevelContent();
            var difficultyCurve = playableAdsSetting.getLevelDifficultCurve();
            var position = playableAdsSetting.getLevelPosition();
            var scale = playableAdsSetting.getLevelScale();
            if(levelContent == "" || levelContent == "{}" || levelContent == null){
                this.CreateLevelFromPrefab();
            }else{
                this.CreateLevelFromContent(levelContent, position, '(1.75,1.75,1.75)', 44);
            }
            // #endregion
        }else{
            if(playableAdsSetting.canGetValue){
                var levelContent = playableAdsSetting.getLevelContent();
                var difficultyCurve = playableAdsSetting.getLevelDifficultCurve();
                var position = playableAdsSetting.getLevelPosition();
                var scale = playableAdsSetting.getLevelScale();
                
                if(levelContent == "" || levelContent == "{}" || levelContent == null){
                    this.CreateLevelFromPrefab();
                }else{
                    console.log("Creative Level From Content");
                    this.CreateLevelFromContent(levelContent, position, scale, difficultyCurve);
                }
            }else{
                if(this.levelPrefabs.length != 0 ){
                    this.CreateLevelFromPrefab();
                }else{
                    this.currentLevel = this.levelContainer.children[2].getComponent(LevelPassagerSystem);
                }
            }
        }

    */

    //#endregion

    //#region Sound Methods
    getMusicState (): string
    {
        return this.currentPlayableAdsSettings?.sound?.music?.state || '';
    }

    getMusicVolume (): string
    {
        return this.currentPlayableAdsSettings?.sound?.music?.volume || '';
    }

    getSoundState (): string
    {
        return this.currentPlayableAdsSettings?.sound?.sound?.state || '';
    }

    getSoundVolume (): string
    {
        return this.currentPlayableAdsSettings?.sound?.sound?.volume || '';
    }

    /* TEMPALTE AUDIO

        var playableAdsSetting = PlayableAdsSetting.instance;
        if(!playableAdsSetting.canGetValue) return;

        var configMusicState = playableAdsSetting.getMusicState();
        if(configMusicState != ""){
            var configMusicVolumeStr = playableAdsSetting.getMusicVolume();
            var configMusicVolume = parseFloat(configMusicVolumeStr.toString());
            this.musicState = configMusicState == "enabled" ? true : false;

            this.audioSources[AudioType.Background].volume = configMusicVolume;
        }

        var configSoundState = playableAdsSetting.getSoundState();
        if(configSoundState != ""){
            var configSoundVolumeStr = playableAdsSetting.getSoundVolume();
            var configSoundVolume = parseFloat(configSoundVolumeStr.toString());
            this.soundState = configSoundState == "enabled" ? true : false;
            
            for (let i = 0; i < this.audioSources.length; i++) {
                this.audioSources[i].volume = configSoundVolume;
            }
            for (let i = 0; i < this.carMoveSounds.length; i++) {
                this.carMoveSounds[i].volume = configSoundVolume;
            }
        }
    */

    //#endregion

    //#region Tutorial Methods
    getTutorialState (): string
    {
        return this.currentPlayableAdsSettings?.tutorial?.state || '';
    }

    getTutorialType (): string
    {
        return this.currentPlayableAdsSettings?.tutorial?.type || '';
    }

    /* TEMPLATE TUTORIAL
        var playableAdsSetting = PlayableAdsSetting.instance;
        if(!playableAdsSetting.canGetValue) return;
        
        var tutorialState = playableAdsSetting.getTutorialState();
        if(tutorialState != ""){
            this.tutorialState = tutorialState == "enabled" ? true : false;
            this.tutorialType = playableAdsSetting.getTutorialType();
            this.justNormalTutorial = this.tutorialType == "Type2" ? true : false;
        }
    */

    //#endregion

    //#region Mechanic Methods
    getMechanicState (): string
    {
        return this.currentPlayableAdsSettings?.mechanic?.state || '';
    }

    getMechanicsName (): string
    {
        return this.currentPlayableAdsSettings?.mechanic?.content || '';
    }

    getMechanicPosition (): string
    {
        return this.currentPlayableAdsSettings?.mechanic?.position || '';
    }

    /* TEMPLATE MECHANIC
        var playableAdsSetting = PlayableAdsSetting.instance;

        var mechanicsState = playableAdsSetting.getMechanicState();
        var mechanicsName = playableAdsSetting.getMechanicsName();
        
        if(mechanicsState != ""){
            if(mechanicsState != "Enable"){
                this.scoreBaseNodes.forEach(element => {
                    element.active = false;
                });
            }else{
                this.currentMechanicsName = mechanicsName;
            }
        }
    */

    //#endregion

    //#region Customize Methods
    getLevelDifficultCurve (): string
    {
        return this.currentPlayableAdsSettings?.customize?.difficultCurve || '';
    }
    getNumberSlot (): string
    {
        return this.currentPlayableAdsSettings?.customize?.numberSlot || '';
    }
    getOffsetSlot (): string
    {
        return this.currentPlayableAdsSettings?.customize?.offsetSlot || '';
    }
    getDragonNormalSpeed (): string
    {
        return this.currentPlayableAdsSettings?.customize?.dragonNormalSpeed || '';
    }
    getDragonWarningSpeed (): string
    {
        return this.currentPlayableAdsSettings?.customize?.dragonWarningSpeed || '';
    }
    getColorByIndex ( index: number ): string
    {
        return this.currentPlayableAdsSettings?.customize?.color[ `Color_${ index }` ] || '';
    }

    /* TEMPLATE CUSTOMIZE COLOR
        GetColorByType(index: number): Color{
            var playableAdsSetting = PlayableAdsSetting.instance;
            var colorManagement = this.colorConfigContainerSA.colorDatas;
            if(playableAdsSetting.canGetValue){
                var colorStr = "Color_" + index;
                var colorHex = playableAdsSetting.getColorByIndex(index);
                if(typeof colorHex === 'string'){
                    if(colorHex && colorHex.length > 0){
                        let r = parseInt(colorHex.substr(1,2),16);
                        let g = parseInt(colorHex.substr(3,2),16);
                        let b = parseInt(colorHex.substr(5,2),16);
                        return new Color(r,g,b);
                    }
                    return colorManagement.colorData[index]?.mainColor || Color.WHITE;
                }
                return colorManagement.colorData[index]?.mainColor || Color.WHITE;
            }
            return colorManagement.colorData[index]?.mainColor || Color.WHITE;
        }
    */

    //#endregion

    //#region Utility Methods

    isEnabled ( state: string ): boolean
    {
        return state === 'enabled';
    }

    parseVolume ( volumeStr: string ): number
    {
        const vol = parseFloat( volumeStr );
        return isNaN( vol ) ? 0.7 : Math.max( 0, Math.min( 1, vol ) );
    }


    getCTASettings ()
    {
        return this.currentPlayableAdsSettings?.cta || null;
    }

    getSoundSettings ()
    {
        return this.currentPlayableAdsSettings?.sound || null;
    }

    getAllSettings (): PlayableAdsSettings
    {
        return this.currentPlayableAdsSettings;
    }



    resetToDefault (): void
    {
        this.currentPlayableAdsSettings = {
            mechanic: {
                position: '',
                state: '',
                content: ''
            },
            level: {
                content: '',
                position: '',
                scale: ''
            },
            cta: {
                state: '',
                type: '',
                size: '',
                height: '',
                color: '',
                text: '',
                backgroundColor: '',
                outline: {
                    state: '',
                    color: '',
                    width: ''
                },
                position: ''
            },
            sound: {
                music: {
                    state: '',
                    volume: ''
                },
                sound: {
                    state: '',
                    volume: ''
                }
            },
            tutorial: {
                state: '',
                type: ''
            },
            customize: {
                difficultCurve: '',
                numberSlot: '',
                offsetSlot: '',
                dragonNormalSpeed: '',
                dragonWarningSpeed: '',
                color: {
                    Color_0: '',
                    Color_1: '',
                    Color_2: '',
                    Color_3: '',
                    Color_4: '',
                    Color_5: '',
                    Color_6: '',
                    Color_7: ''
                }
            }
        };
    }
    //#endregion

    //#endregion
}
