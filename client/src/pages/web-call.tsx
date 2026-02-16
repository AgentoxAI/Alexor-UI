import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, PhoneOff } from "lucide-react";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";

// Declare LiveKit types for TypeScript
declare global {
    interface Window {
        LivekitClient: any;
    }
}

interface LogEntry {
    time: string;
    message: string;
    type: 'info' | 'success' | 'error';
}

export default function WebCall() {
    const [status, setStatus] = useState("Ready to test");
    const [statusColor, setStatusColor] = useState("bg-muted");
    const [isCallActive, setIsCallActive] = useState(false);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [participants, setParticipants] = useState<string>("Waiting for connection...");

    const roomRef = useRef<any>(null);
    const audioElementsRef = useRef<HTMLAudioElement[]>([]);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationIdRef = useRef<number | null>(null);
    const visualizerRef = useRef<HTMLDivElement>(null);

    // Initialize visualizer bars
    useEffect(() => {
        if (visualizerRef.current) {
            visualizerRef.current.innerHTML = '';
            for (let i = 0; i < 40; i++) {
                const bar = document.createElement('div');
                bar.className = 'w-1.5 bg-green-500 h-[5%] transition-all duration-75 ease-in-out';
                visualizerRef.current.appendChild(bar);
            }
        }
    }, []);

    const log = (msg: string, type: 'info' | 'success' | 'error' = 'info') => {
        const time = new Date().toLocaleTimeString();
        setLogs(prev => [{ time, message: msg, type }, ...prev]);
        console.log(`[${type.toUpperCase()}] ${msg}`);
    };

    const updateParticipants = () => {
        if (!roomRef.current) return;
        const participants = Array.from(roomRef.current.remoteParticipants.values());

        if (participants.length === 0) {
            setParticipants("No participants yet...");
            return;
        }

        const participantsList = participants.map((p: any) => {
            const tracks = Array.from(p.trackPublications.values()).map((pub: any) => {
                return `[${pub.kind} ${pub.isSubscribed ? '✅' : '⏳'}]`;
            }).join(' ');
            return `${p.identity} (${p.name}) ${tracks}`;
        }).join('\n');

        setParticipants(participantsList);
    };

    const startVisualizer = (stream: MediaStream) => {
        try {
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            }
            if (audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume();
            }

            const source = audioContextRef.current.createMediaStreamSource(stream);
            analyserRef.current = audioContextRef.current.createAnalyser();
            analyserRef.current.fftSize = 64;
            source.connect(analyserRef.current);
            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

            const draw = () => {
                animationIdRef.current = requestAnimationFrame(draw);
                analyserRef.current!.getByteFrequencyData(dataArray);
                const bars = visualizerRef.current?.getElementsByTagName('div');
                if (bars) {
                    for (let i = 0; i < bars.length; i++) {
                        const height = Math.max(5, dataArray[i] / 1.5);
                        (bars[i] as HTMLElement).style.height = height + '%';
                    }
                }
            };
            draw();
        } catch (e: any) {
            log(`Visualizer Error: ${e.message}`, "error");
        }
    };

    const stopVisualizer = () => {
        if (animationIdRef.current) {
            cancelAnimationFrame(animationIdRef.current);
        }
        const bars = visualizerRef.current?.getElementsByTagName('div');
        if (bars) {
            for (let i = 0; i < bars.length; i++) {
                (bars[i] as HTMLElement).style.height = '5%';
            }
        }
    };

    const handleDisconnect = () => {
        setIsCallActive(false);
        setStatus("Disconnected");
        setStatusColor("bg-muted");
        stopVisualizer();
        setParticipants("Disconnected");

        // Cleanup Audio Elements
        audioElementsRef.current.forEach(el => el.remove());
        audioElementsRef.current = [];
        log("🧹 Cleaned up audio elements", "info");
    };

    const startCall = async () => {
        setStatus("Requesting token...");
        setStatusColor("bg-yellow-500");
        log("Requesting token from backend...");

        try {
            // Check for agent_id in URL
            const urlParams = new URLSearchParams(window.location.search);
            const agentId = urlParams.get('agent_id');

            const bodyData: any = {
                name: "Web Tester",
            };

            if (agentId) {
                bodyData.agent_id = agentId;
                log(`Using Agent ID from URL: ${agentId}`, "info");
            } else {
                // Fallback/Default for testing without ID
                bodyData.system_prompt = "You are a helpful AI assistant talking to a user via browser.";
                bodyData.voice_id = "shimmer";
            }

            const response = await fetchWithAuth(`${API_BASE_URL}/api/browser-call/token`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyData)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: "Failed to get token" }));

                // Check for insufficient balance error
                if (errorData.error === "Insufficient Balance") {
                    setStatus("Insufficient Balance");
                    setStatusColor("bg-red-500");
                    log("❌ Insufficient Balance", "error");
                    return;
                }

                throw new Error(errorData.error || "Failed to get token");
            }

            const data = await response.json();

            setStatus("Connecting to Alexor...");
            log(`Got token. Room: ${data.room_name}`);

            // Initialize Room
            const { Room, RoomEvent, Track, VideoPresets } = window.LivekitClient;
            roomRef.current = new Room({
                adaptiveStream: true,
                dynacast: true,
                videoCaptureDefaults: { resolution: VideoPresets.h720.resolution }
            });

            // --- Event Listeners ---
            roomRef.current.on(RoomEvent.Connected, () => {
                log("✅ Connected to Room!", "success");
                setStatus("Connected! Waiting for Audio...");
                setStatusColor("bg-green-500");
                setIsCallActive(true);
                updateParticipants();
            });

            roomRef.current.on(RoomEvent.ParticipantConnected, (p: any) => {
                log(`👤 Participant Joined: ${p.identity}`, "info");
                updateParticipants();
            });

            roomRef.current.on(RoomEvent.TrackSubscribed, (track: any, publication: any, participant: any) => {
                log(`🎧 Track Subscribed: ${track.kind} (${track.sid}) from ${participant.identity}`, "success");

                if (track.kind === Track.Kind.Audio) {
                    setStatus("Audio Received! Playing...");
                    const element = track.attach();
                    document.body.appendChild(element);
                    audioElementsRef.current.push(element);

                    element.play().then(() => {
                        log("🔊 Audio Element Playing!", "success");
                        setStatus("Call Live - Speak Now");
                    }).catch((e: any) => {
                        log(`🔇 Autoplay Blocked: ${e.message}`, "error");
                        setStatus("⚠️ CLICK HERE TO UNMUTE");
                        setStatusColor("bg-orange-500");
                        document.body.onclick = () => {
                            element.play();
                            log("🔊 User clicked - Resuming audio", "success");
                        };
                    });

                    startVisualizer(element.srcObject);
                }
            });

            roomRef.current.on(RoomEvent.TrackSubscriptionFailed, (track: any, pub: any, err: any) => {
                log(`❌ Subscription Failed: ${err}`, "error");
            });

            roomRef.current.on(RoomEvent.Disconnected, () => {
                log("Disconnected from room", "error");
                handleDisconnect();
            });

            // Connect
            await roomRef.current.connect(data.url, data.token);
            log("Room Connect call finished.");

            // Publish Mic
            log("Publishing Microphone...", "info");
            await roomRef.current.localParticipant.enableCameraAndMicrophone({ video: false, audio: true });
            log("🎤 Microphone Published", "success");

        } catch (error: any) {
            log(`CRITICAL ERROR: ${error.message}`, "error");
            if (error.message === "Insufficient Balance") {
                setStatus("Insufficient Balance");
                setStatusColor("bg-red-500");
                return;
            }
            setStatus("Cannot connect to Alexor, Please try again later");
            setStatusColor("bg-red-500");
        }
    };

    const endCall = async () => {
        if (roomRef.current) {
            await roomRef.current.disconnect();
        }
    };

    const getLogColor = (type: string) => {
        switch (type) {
            case 'success': return 'text-green-400';
            case 'error': return 'text-red-400';
            default: return 'text-blue-400';
        }
    };

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Alexor Web Call 🕵️‍♂️</h1>
                <p className="text-muted-foreground mt-2">Test voice calls directly from your browser</p>
            </div>

            {/* Status Card */}
            <Card>
                <CardContent className="pt-6">
                    <div className={`p-4 rounded-lg ${statusColor} text-center font-bold text-lg text-white`}>
                        {status}
                    </div>
                </CardContent>
            </Card>

            {/* Controls */}
            <div className="flex gap-4 justify-center">
                <Button
                    onClick={startCall}
                    disabled={isCallActive}
                    className="bg-green-500 hover:bg-green-600"
                    size="lg"
                >
                    <Phone className="mr-2 h-5 w-5" />
                    Start Call
                </Button>
                <Button
                    onClick={endCall}
                    disabled={!isCallActive}
                    variant="destructive"
                    size="lg"
                >
                    <PhoneOff className="mr-2 h-5 w-5" />
                    End Call
                </Button>
            </div>

            {/* Visualizer */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Audio Visualizer</CardTitle>
                </CardHeader>
                <CardContent>
                    <div
                        ref={visualizerRef}
                        className="h-16 bg-muted rounded-lg overflow-hidden flex items-end justify-center gap-0.5 border"
                    />
                </CardContent>
            </Card>

            {/* Participants */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Remote Participants</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="font-mono text-sm whitespace-pre-wrap">
                        {participants}
                    </div>
                </CardContent>
            </Card>

            {/* Debug Panel */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Debug Logs</CardTitle>
                    <CardDescription>Real-time connection and audio logs</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-80 overflow-y-auto bg-muted/50 rounded-lg p-4 font-mono text-sm space-y-1">
                        {logs.map((log, idx) => (
                            <div key={idx} className="border-b border-border/50 pb-1">
                                <span className="text-muted-foreground mr-2">[{log.time}]</span>
                                <span className={getLogColor(log.type)}>{log.message}</span>
                            </div>
                        ))}
                        {logs.length === 0 && (
                            <div className="text-muted-foreground">No logs yet...</div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
