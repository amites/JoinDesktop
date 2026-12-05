import { clipboard } from 'electron';

export class ClipboardChecker{
    constructor(pollingTime,callback){
        this.pollingTime = pollingTime;
        this.callback = callback;
        this.lastText = null;
    }
    start(){
        if(this.interval) return;

        console.log("Start monitoring clipboard",this.pollingTime);
        // The clipboard API is asynchronous now, so the starting text is read here instead of in the constructor.
        const firstRead = this.get().then(text=>{
            if(this.lastText === null){
                this.lastText = text;
            }
        }).catch(error=>console.log("Couldn't read clipboard",error));
        let reading = false;
        this.interval = setInterval(async ()=>{
            if(!this.callback || reading) return;
            
            reading = true;
            let text = null;
            try{
                await firstRead;
                text = await this.get();
            }catch(error){
                console.log("Couldn't read clipboard",error);
                return;
            }finally{
                reading = false;
            }
            if(text == this.lastText) return;

            // console.log("Clipboard changed to ",text);
            this.lastText = text;
            this.callback(text);
        },this.pollingTime);
    }
    stop(){
        if(!this.interval) return;

        console.log("Stop monitoring clipboard");
        clearInterval(this.interval);
        this.interval = null;
    }
    setClipboardText(text){
        if(!text) return;

        this.lastText = text;
        clipboard.writeText(text).catch(error=>console.log("Couldn't set clipboard",error));
        console.log("Set clipboard",text);
    }
    get(){
        return clipboard.readText();
    }
}
