class MuseAI {
    constructor() {
        this.selectedEmotions = new Map();
        this.selectedStyle = '';
        this.isUpdating = false; // 무한 루프 방지
        this.init();
    }

    init() {
        this.bindEvents();
        this.defineEmotions();
    }

    defineEmotions() {
        this.emotionDefinitions = {
            joy: {
                korean: '기쁨',
                description: '밝고 경쾌한 에너지, 희망찬 멜로디',
                musicTerms: ['upbeat', 'major key', 'bright', 'energetic', 'cheerful'],
                koreanTerms: ['경쾌한', '밝은', '희망찬', '활기찬']
            },
            melancholy: {
                korean: '슬픔',
                description: '깊은 감성, 애절한 선율, 내성적 분위기',
                musicTerms: ['minor key', 'slow tempo', 'emotional', 'melancholic', 'introspective'],
                koreanTerms: ['애절한', '깊은', '감성적인', '내성적인']
            },
            anger: {
                korean: '분노',
                description: '강렬한 에너지, 격정적인 리듬',
                musicTerms: ['aggressive', 'intense', 'powerful', 'driving rhythm', 'distorted'],
                koreanTerms: ['격렬한', '강렬한', '파워풀한', '역동적인']
            },
            hope: {
                korean: '희망',
                description: '따뜻하고 위로가 되는 선율, 점진적 상승',
                musicTerms: ['uplifting', 'warm', 'inspiring', 'crescendo', 'optimistic'],
                koreanTerms: ['따뜻한', '위로가 되는', '희망적인', '영감을 주는']
            },
            fear: {
                korean: '공허함',
                description: '텅 빈 공간감, 미니멀한 구성',
                musicTerms: ['ambient', 'sparse', 'empty', 'minimal', 'atmospheric'],
                koreanTerms: ['공허한', '미니멀한', '텅 빈', '대기적인']
            },
            anxiety: {
                korean: '불안',
                description: '불안정한 리듬, 긴장감 있는 화성',
                musicTerms: ['tense', 'unstable', 'dissonant', 'nervous', 'restless'],
                koreanTerms: ['긴장된', '불안정한', '초조한', '불안한']
            },
            peace: {
                korean: '평온',
                description: '고요하고 안정적인 분위기, 자연스러운 흐름',
                musicTerms: ['calm', 'serene', 'peaceful', 'flowing', 'gentle'],
                koreanTerms: ['고요한', '평화로운', '안정적인', '부드러운']
            },
            fatigue: {
                korean: '피로',
                description: '느린 템포, 무거운 분위기, 지친 감정',
                musicTerms: ['slow', 'heavy', 'tired', 'weary', 'dragging'],
                koreanTerms: ['느린', '무거운', '지친', '피곤한']
            }
        };
    }

    bindEvents() {
        // 감정 버튼 이벤트
        document.querySelectorAll('.emotion-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.toggleEmotion(e));
        });

        // 스타일 버튼 이벤트
        document.querySelectorAll('.style-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectStyle(e));
        });

        // 생성 버튼 이벤트
        document.getElementById('generateBtn').addEventListener('click', () => {
            this.generatePrompts();
        });

        // 복사 버튼 이벤트
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('copy-btn')) {
                this.copyToClipboard(e.target.dataset.target);
            }
        });
    }

    toggleEmotion(e) {
        const btn = e.target;
        const emotion = btn.dataset.emotion;
        const color = btn.dataset.color;

        if (this.selectedEmotions.has(emotion)) {
            this.selectedEmotions.delete(emotion);
            btn.classList.remove('selected');
        } else {
            // 새로운 감정 추가 시 균등 분배
            const newSize = this.selectedEmotions.size + 1;
            const equalShare = Math.floor(100 / newSize);
            
            // 기존 감정들의 비율 재조정
            this.selectedEmotions.forEach((data) => {
                data.intensity = equalShare;
            });
            
            // 새 감정 추가
            this.selectedEmotions.set(emotion, { 
                intensity: equalShare, 
                color 
            });
            
            btn.classList.add('selected');
        }

        // 감정이 제거된 경우 남은 감정들을 100%로 재분배
        if (this.selectedEmotions.size > 0) {
            this.redistributeEmotions();
        }

        this.updateEmotionMixer();
    }

    // 감정 비율을 100%로 재분배하는 메서드
    redistributeEmotions() {
        if (this.selectedEmotions.size === 0) return;
        
        const emotions = Array.from(this.selectedEmotions.keys());
        const equalShare = Math.floor(100 / emotions.length);
        const remainder = 100 - (equalShare * emotions.length);
        
        emotions.forEach((emotion, index) => {
            let intensity = equalShare;
            // 나머지를 첫 번째 감정에 추가
            if (index === 0) {
                intensity += remainder;
            }
            this.selectedEmotions.get(emotion).intensity = intensity;
        });
    }

    selectStyle(e) {
        document.querySelectorAll('.style-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        e.target.classList.add('selected');
        this.selectedStyle = e.target.dataset.style;
    }

    updateEmotionMixer() {
        const container = document.querySelector('.selected-emotions');
        const controlsContainer = document.querySelector('.intensity-controls');
        
        container.innerHTML = '';
        controlsContainer.innerHTML = '';

        // 총합 표시 추가
        if (this.selectedEmotions.size > 0) {
            const totalSum = Array.from(this.selectedEmotions.values())
                .reduce((sum, data) => sum + data.intensity, 0);
            
            const totalDisplay = document.createElement('div');
            totalDisplay.className = 'total-display';
            totalDisplay.style.cssText = `
                text-align: center;
                margin-bottom: 20px;
                padding: 10px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 10px;
                font-weight: bold;
                color: ${totalSum === 100 ? '#2ECC71' : '#E74C3C'};
            `;
            totalDisplay.innerHTML = `총 감정 비율: ${totalSum}%`;
            container.appendChild(totalDisplay);
        }

        this.selectedEmotions.forEach((data, emotion) => {
            const emotionDef = this.emotionDefinitions[emotion];
            
            // 감정 태그 생성
            const tag = document.createElement('div');
            tag.className = 'emotion-tag';
            tag.style.backgroundColor = data.color + '40';
            tag.style.borderLeft = `4px solid ${data.color}`;
            tag.innerHTML = `
                <span>${emotionDef.korean}</span>
                <span style="font-size: 0.8em; opacity: 0.8;">${data.intensity}%</span>
            `;
            container.appendChild(tag);

            // 강도 조절 슬라이더 생성
            const sliderContainer = document.createElement('div');
            sliderContainer.className = 'intensity-slider';
            sliderContainer.innerHTML = `
                <label>${emotionDef.korean} 강도: <span id="${emotion}-value">${data.intensity}%</span></label>
                <input type="range" class="slider" min="1" max="99" value="${data.intensity}" 
                       data-emotion="${emotion}" style="background: linear-gradient(to right, ${data.color}, ${data.color}40);">
            `;
            
            const slider = sliderContainer.querySelector('.slider');
            slider.addEventListener('input', (e) => {
                if (this.isUpdating) return;
                
                const newValue = parseInt(e.target.value);
                const oldValue = this.selectedEmotions.get(emotion).intensity;
                const difference = newValue - oldValue;
                
                // 현재 감정의 값 업데이트
                this.selectedEmotions.get(emotion).intensity = newValue;
                
                // 다른 감정들에서 차이만큼 조정
                this.adjustOtherEmotions(emotion, difference);
                
                // UI 업데이트
                this.isUpdating = true;
                this.updateEmotionMixer();
                this.isUpdating = false;
            });
            
            controlsContainer.appendChild(sliderContainer);
        });
    }

    // 다른 감정들의 비율을 조정하여 총합을 100%로 유지
    adjustOtherEmotions(changedEmotion, difference) {
        const otherEmotions = Array.from(this.selectedEmotions.keys())
            .filter(emotion => emotion !== changedEmotion);
        
        if (otherEmotions.length === 0) return;
        
        // 각 감정에서 균등하게 차이를 분배
        const adjustmentPerEmotion = Math.floor(difference / otherEmotions.length);
        let remainingAdjustment = difference - (adjustmentPerEmotion * otherEmotions.length);
        
        otherEmotions.forEach((emotion, index) => {
            const currentIntensity = this.selectedEmotions.get(emotion).intensity;
            let newIntensity = currentIntensity - adjustmentPerEmotion;
            
            // 나머지 조정을 첫 번째 감정에 적용
            if (index === 0) {
                newIntensity -= remainingAdjustment;
            }
            
            // 1-99 범위 내로 제한
            newIntensity = Math.max(1, Math.min(99, newIntensity));
            this.selectedEmotions.get(emotion).intensity = newIntensity;
        });
        
        // 정확히 100%가 되도록 미세 조정
        this.ensureExact100Percent();
    }

    // 정확히 100%가 되도록 미세 조정
    ensureExact100Percent() {
        const emotions = Array.from(this.selectedEmotions.keys());
        if (emotions.length === 0) return;
        
        const currentTotal = emotions.reduce((sum, emotion) => 
            sum + this.selectedEmotions.get(emotion).intensity, 0);
        
        const difference = 100 - currentTotal;
        
        if (difference !== 0) {
            // 첫 번째 감정에 차이를 적용
            const firstEmotion = emotions[0];
            const currentValue = this.selectedEmotions.get(firstEmotion).intensity;
            const newValue = Math.max(1, Math.min(99, currentValue + difference));
            this.selectedEmotions.get(firstEmotion).intensity = newValue;
        }
    }

    generatePrompts() {
        if (this.selectedEmotions.size === 0) {
            alert('최소 하나의 감정을 선택해주세요.');
            return;
        }

        const koreanPrompt = this.generateKoreanPrompt();
        const englishPrompt = this.generateEnglishPrompt();

        document.getElementById('koreanPrompt').textContent = koreanPrompt;
        document.getElementById('englishPrompt').textContent = englishPrompt;
        document.getElementById('promptResults').classList.add('show');

        // 결과로 스크롤
        document.getElementById('promptResults').scrollIntoView({ 
            behavior: 'smooth' 
        });
    }

    generateKoreanPrompt() {
        const emotions = Array.from(this.selectedEmotions.entries());
        const dominantEmotion = emotions.reduce((a, b) => 
            a[1].intensity > b[1].intensity ? a : b
        );

        const mainEmotionDef = this.emotionDefinitions[dominantEmotion[0]];
        const intensity = dominantEmotion[1].intensity;
        
        let prompt = '';
        
        // 현재 심리상태 묘사
        if (intensity >= 80) {
            prompt += `지금 내 마음에서 ${mainEmotionDef.description}이 강렬하게 밀려와 온 존재를 휩쓸고 있다. `;
        } else if (intensity >= 60) {
            prompt += `${mainEmotionDef.description}이 내 영혼 깊숙이 스며들며 은은하게 퍼져나간다. `;
        } else {
            prompt += `희미한 ${mainEmotionDef.description}이 마음 한편에 조용히 자리잡고 있다. `;
        }

        // 복합 감정 표현
        if (emotions.length > 1) {
            prompt += `하지만 감정은 복잡한 법, `;
            
            emotions.forEach(([emotion, data], index) => {
                if (emotion === dominantEmotion[0]) return;
                
                const def = this.emotionDefinitions[emotion];
                const ratio = data.intensity;
                
                if (ratio >= 20) {
                    prompt += `${def.description}이 ${ratio}%로 얽혀들며, `;
                } else {
                    prompt += `${def.description}(${ratio}%)의 흔적이 `;
                }
            });
            
            prompt += `여러 감정이 하나의 독특한 풍경을 만들어내고 있다. `;
        }

        // 음악적 표현 요구
        const styleDescription = {
            acoustic: '따뜻한 어쿠스틱 사운드',
            electronic: '미래적 일렉트로닉 음향',
            classical: '웅장한 클래식 하모니',
            jazz: '자유로운 재즈 리듬',
            rock: '강렬한 록 사운드',
            ambient: '몽환적 앰비언트 음향'
        };

        if (this.selectedStyle) {
            prompt += `이러한 감정들을 ${styleDescription[this.selectedStyle]}으로 표현해달라. `;
        }

        // 구체적인 음악적 요소
        const koreanTerms = emotions.flatMap(([emotion]) => 
            this.emotionDefinitions[emotion].koreanTerms
        );
        
        prompt += `${koreanTerms.slice(0, 3).join(', ')}의 분위기를 담아 내 영혼의 이야기를 들려주는 음악이 되어달라. `;
        
        // 마무리
        prompt += `이 음악을 통해 지금의 모든 감정이 아름다운 선율로 승화되어, 한 인간의 진솔한 감정적 고백이자 예술적 표현이 되기를 바란다.`;

        return prompt;
    }

    generateEnglishPrompt() {
        const emotions = Array.from(this.selectedEmotions.entries());
        const dominantEmotion = emotions.reduce((a, b) => 
            a[1].intensity > b[1].intensity ? a : b
        );

        const mainEmotionDef = this.emotionDefinitions[dominantEmotion[0]];
        const intensity = dominantEmotion[1].intensity;
        
        let prompt = '';
        
        // Current psychological state
        if (intensity >= 80) {
            prompt += `Right now, ${mainEmotionDef.description} surges powerfully through my soul, overwhelming my entire being. `;
        } else if (intensity >= 60) {
            prompt += `${mainEmotionDef.description} quietly permeates deep into my spirit, spreading gently throughout. `;
        } else {
            prompt += `A subtle ${mainEmotionDef.description} settles quietly in a corner of my heart. `;
        }

        // Complex emotions
        if (emotions.length > 1) {
            prompt += `Yet emotions are complex; `;
            
            emotions.forEach(([emotion, data], index) => {
                if (emotion === dominantEmotion[0]) return;
                
                const def = this.emotionDefinitions[emotion];
                const ratio = data.intensity;
                
                if (ratio >= 20) {
                    prompt += `${def.description} weaves in with ${ratio}% intensity, `;
                } else {
                    prompt += `traces of ${def.description} (${ratio}%) linger `;
                }
            });
            
            prompt += `creating a unique emotional landscape. `;
        }

        // Musical expression
        const styleDescriptions = {
            acoustic: 'warm acoustic sounds',
            electronic: 'futuristic electronic soundscapes',
            classical: 'majestic classical harmonies',
            jazz: 'free-flowing jazz rhythms',
            rock: 'powerful rock energy',
            ambient: 'dreamlike ambient atmospheres'
        };

        if (this.selectedStyle) {
            prompt += `Express these emotions through ${styleDescriptions[this.selectedStyle]}. `;
        }

        // Musical elements
        const englishTerms = emotions.flatMap(([emotion]) => 
            this.emotionDefinitions[emotion].musicTerms
        );
        
        prompt += `Embody ${englishTerms.slice(0, 4).join(', ')} to tell my soul's story through music. `;
        
        // Closing
        prompt += `Let this composition transform all my current emotions into beautiful melodies, becoming a sincere emotional confession and artistic expression.`;

        return prompt;
    }

    async copyToClipboard(targetId) {
        const text = document.getElementById(targetId).textContent;
        try {
            await navigator.clipboard.writeText(text);
            
            // 복사 완료 피드백
            const btn = document.querySelector(`[data-target="${targetId}"]`);
            const originalText = btn.textContent;
            btn.textContent = '복사됨!';
            btn.style.background = 'rgba(46, 204, 113, 0.8)';
            
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.background = '';
            }, 2000);
        } catch (err) {
            console.error('복사 실패:', err);
            alert('복사에 실패했습니다.');
        }
    }
}

// 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    new MuseAI();
});