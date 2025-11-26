class effect{

    
    constructor(name, duration){
        this.name = name;
        this.duration = duration;
    }

    tick() {
        this.duration -= 1;
    }
}