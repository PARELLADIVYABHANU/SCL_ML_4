const videoElement = document.getElementById("video");
const canvasElement = document.getElementById("canvas");
const canvasCtx = canvasElement.getContext("2d");
const gestureText = document.getElementById("gesture");

function detectGesture(landmarks){

    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];

    if(
        Math.abs(thumbTip.x-indexTip.x)<0.05 &&
        Math.abs(thumbTip.y-indexTip.y)<0.05
    ){
        return "OK";
    }

    if(
        indexTip.y < landmarks[6].y &&
        middleTip.y < landmarks[10].y &&
        ringTip.y < landmarks[14].y &&
        pinkyTip.y < landmarks[18].y
    ){
        return "STOP";
    }

    if(
        indexTip.y < landmarks[6].y &&
        middleTip.y < landmarks[10].y &&
        ringTip.y > landmarks[14].y &&
        pinkyTip.y > landmarks[18].y
    ){
        return "PEACE";
    }

    return "HI";
}

function onResults(results){

    canvasElement.width = videoElement.videoWidth;
    canvasElement.height = videoElement.videoHeight;

    canvasCtx.save();
    canvasCtx.clearRect(
        0,
        0,
        canvasElement.width,
        canvasElement.height
    );

    canvasCtx.drawImage(
        results.image,
        0,
        0,
        canvasElement.width,
        canvasElement.height
    );

    if(results.multiHandLandmarks){

        for(const landmarks of results.multiHandLandmarks){

            const gesture = detectGesture(landmarks);
            gestureText.innerHTML = gesture;

            for(const point of landmarks){

                canvasCtx.beginPath();
                canvasCtx.arc(
                    point.x*canvasElement.width,
                    point.y*canvasElement.height,
                    5,
                    0,
                    2*Math.PI
                );

                canvasCtx.fillStyle="lime";
                canvasCtx.fill();
            }
        }
    }

    canvasCtx.restore();
}

const hands = new Hands({
    locateFile:(file)=>{
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands:1,
    modelComplexity:1,
    minDetectionConfidence:0.7,
    minTrackingConfidence:0.7
});

hands.onResults(onResults);

const camera = new Camera(videoElement,{
    onFrame:async()=>{
        await hands.send({image:videoElement});
    },
    width:640,
    height:480
});

camera.start();