import puzzleFile from  './subdetective-puzzles.json'
import './index.css';

import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

// ==========================================
// DAILY PUZZLE DATA
// ==========================================

const puzzle = puzzleFile.puzzles[0];

const PUZZLE_DATA = {
    subreddit: puzzle.subreddit.trim().replace(/^r\//i, '').toLowerCase(),

    post: {
        username: puzzle.poster.trim().replace(/^u\//i, ''),
        title: puzzle.header,
        content: puzzle.content,
        profilePicture: ''
    },

    community: {
        weeklyVisitors: puzzle.weeklyVisitors,
        weeklyContributors: puzzle.weeklyContributors,
        icon: puzzle.iconUrl
    }
};

// ==========================================
// GAME SETTINGS
// ==========================================

// Cloud placement controls (coordinates are relative to the sky).
// Change x and y to move a cloud; change size to make it larger or smaller.
const CLOUD_LAYOUT = [
    { x: 4, y: 200, size: 68 },
    { x: 23, y: 72, size: 58 },
    { x: 42, y: 10, size: 62 },
    { x: 57, y: 82, size: 54 },
    { x: 72, y: 34, size: 70 },
    { x: 88, y: 105, size: 56 },
    { x: 34, y: 350, size: 52 }
];

const GAME_SETTINGS = {
    guessesForStats: 1,
    guessesForIcon: 2,
    guessesBeforeLetters: 2
};

// ==========================================
// CONFETTI SETTINGS
// ==========================================

const CONFETTI_COLORS = [
    '#ff4500',
    '#22c55e',
    '#facc15',
    '#3b82f6',
    '#a855f7',
    '#ec4899'
];


// ==========================================
// RETRO PIXEL-ART BACKGROUND
// ==========================================

const PixelBackground = () => (
    <>
        <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');

            .pixel-title-screen {
                font-family: 'Press Start 2P', monospace;
                -webkit-font-smoothing: none;
                -moz-osx-font-smoothing: grayscale;
            }

            .pixel-game-title {
                font-size: clamp(18px, 4vw, 27px);
                line-height: 1.6;
                letter-spacing: 0;
                text-align: center;
                -webkit-text-stroke: 1px currentColor;
                text-shadow: 1px 0 currentColor, -1px 0 currentColor;
            }

            .pixel-subtitle {
                font-size: 9px;
                line-height: 2.1;
                text-align: center;
            }

            .pixel-card-label {
                font-size: 9px;
                line-height: 2;
                text-align: center;
            }

            .pixel-card-copy {
                font-size: 9px;
                line-height: 2.2;
                text-align: center;
            }

            .pixel-card-meta {
                font-size: 8px;
                line-height: 2;
                text-align: center;
            }

            .pixel-play-button {
                font-family: 'Press Start 2P', monospace;
                font-size: 10px;
                line-height: 2;
                padding: 14px 20px;
            }

            .pixel-footer {
                font-size: 8px;
                line-height: 2;
                text-align: center;
            }

            .pixel-sky {
                position: absolute;
                inset: 0;
                z-index: 0;
                overflow: hidden;
                pointer-events: none;
                background: linear-gradient(
                    180deg,
                    #16dce8 0%,
                    #12b9ef 32%,
                    #1689f5 66%,
                    #244cff 100%
                );
            }

            /* Distant hills: lower profile and subtle cool atmospheric tint */
            /* Flat foreground grass strip */
            .pixel-grass {
                position: absolute;
                left: 0;
                right: 0;
                bottom: 14px;
                height: 54px;
                z-index: 3;
                background: #43b84f;
                box-shadow: inset 0 8px 0 rgba(28, 132, 57, 0.18);
            }



            /* User-drawn pixel sun and animated rays */
            .pixel-sun {
                position: absolute;
                top: 24px;
                right: 28px;
                width: 76px;
                height: 76px;
                z-index: 0;
                pointer-events: none;
                animation: sun-bob 3.2s ease-in-out infinite;
            }

            .pixel-sun-ball {
                position: absolute;
                inset: 8px;
                width: 60px;
                height: 60px;
                object-fit: contain;
                image-rendering: pixelated;
            }

            .pixel-sun-ray {
                position: absolute;
                left: 50%;
                top: 50%;
                width: 28px;
                height: 12px;
                object-fit: contain;
                image-rendering: pixelated;
                transform-origin: center;
                animation: sun-ray-wave 2.4s ease-in-out infinite;
            }

            .pixel-sun-ray:nth-child(2) { --angle: 0deg; animation-delay: -0.2s; }
            .pixel-sun-ray:nth-child(3) { --angle: 45deg; animation-delay: -0.8s; }
            .pixel-sun-ray:nth-child(4) { --angle: 90deg; animation-delay: -1.4s; }
            .pixel-sun-ray:nth-child(5) { --angle: 135deg; animation-delay: -2s; }
            .pixel-sun-ray:nth-child(6) { --angle: 180deg; animation-delay: -0.5s; }
            .pixel-sun-ray:nth-child(7) { --angle: 225deg; animation-delay: -1.1s; }
            .pixel-sun-ray:nth-child(8) { --angle: 270deg; animation-delay: -1.7s; }
            .pixel-sun-ray:nth-child(9) { --angle: 315deg; animation-delay: -2.3s; }

            @keyframes sun-bob {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-5px); }
            }

            @keyframes sun-ray-wave {
                0%, 100% {
                    transform: translate(-50%, -50%) rotate(var(--angle)) translateX(39px) translateY(0) scaleX(1);
                }
                50% {
                    transform: translate(-50%, -50%) rotate(var(--angle)) translateX(42px) translateY(-3px) scaleX(0.88);
                }
            }


            /* Shaded 16-bit pixel clouds */
            .pixel-cloud {
                position: absolute;
                width: var(--cloud-size, 64px);
                height: calc(var(--cloud-size, 64px) / 2);
                z-index: 1;
                pointer-events: none;
                image-rendering: pixelated;
                animation: cloud-bob var(--cloud-duration, 3.4s) ease-in-out infinite;
                animation-delay: var(--cloud-delay, 0s);
            }

            .pixel-cloud svg {
                display: block;
                width: 100%;
                height: 100%;
                shape-rendering: crispEdges;
            }

            .cloud-number {
                position: absolute;
                inset: 0;
                z-index: 2;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #ffffff;
                font-size: 16px;
                font-weight: 800;
                line-height: 1;
                text-shadow: 1px 1px 0 #24566b, -1px -1px 0 #24566b,
                    1px -1px 0 #24566b, -1px 1px 0 #24566b;
                pointer-events: none;
            }


            @keyframes cloud-bob {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-14px); }
            }

            /* User-drawn pixel-art plants, with only the dark canvas made transparent */
            .pixel-plant {
                position: absolute;
                bottom: 100%;
                display: block;
                object-fit: contain;
                object-position: bottom center;
                image-rendering: pixelated;
                pointer-events: none;
                z-index: 2;
            }

            .pixel-grass-strand {
                transform: translateX(-50%);
            }

            .pixel-flower {
                transform: translateX(-50%);
            }

            /* Small, consistently sized pixel bumps with varied silhouettes */
            .pixel-ground-bump {
                position: absolute;
                bottom: 100%;
                width: 18px;
                height: 8px;
                left: var(--bump-left);
                background: #78d65c;
            }

            /* Low two-step rise */
            .bump-shape-one {
                clip-path: polygon(
                    0 100%, 0 75%, 25% 75%, 25% 50%,
                    50% 50%, 50% 25%, 75% 25%,
                    75% 50%, 100% 50%, 100% 100%
                );
            }

            /* Flat-topped, centered bump */
            .bump-shape-two {
                clip-path: polygon(
                    0 100%, 0 75%, 18% 75%, 18% 25%,
                    36% 25%, 36% 0, 68% 0, 68% 25%,
                    86% 25%, 86% 75%, 100% 75%, 100% 100%
                );
            }

            /* Asymmetric stepped bump */
            .bump-shape-three {
                clip-path: polygon(
                    0 100%, 0 50%, 32% 50%, 32% 25%,
                    57% 25%, 57% 0, 82% 0, 82% 50%,
                    100% 50%, 100% 100%
                );
            }

            /* Two small peaks with a shallow dip */
            .bump-shape-four {
                clip-path: polygon(
                    0 100%, 0 50%, 18% 50%, 18% 25%,
                    39% 25%, 39% 50%, 57% 50%,
                    57% 0, 79% 0, 79% 50%,
                    100% 50%, 100% 100%
                );
            }

            /* Gentle stair-step rise and fall */
            .bump-shape-five {
                clip-path: polygon(
                    0 100%, 0 75%, 21% 75%, 21% 50%,
                    43% 50%, 43% 25%, 64% 25%,
                    64% 50%, 82% 50%, 82% 75%,
                    100% 75%, 100% 100%
                );
            }

            .pixel-ground-bump::after {
                content: '';
                position: absolute;
                inset: 0;
                background: linear-gradient(
                    90deg,
                    rgba(255, 255, 255, 0.08),
                    transparent 55%,
                    rgba(25, 100, 43, 0.12)
                );
            }

            /* Soil directly underneath the grass */
            .pixel-soil {
                position: absolute;
                left: 0;
                right: 0;
                bottom: 0;
                height: 14px;
                z-index: 4;
                background: #9b633e;
                border-top: 4px solid #75472f;
            }
        `}</style>

        <div className="pixel-sky" aria-hidden="true">
            {CLOUD_LAYOUT.map((cloud, index) => (
                <div
                    key={index}
                    className="pixel-cloud"
                    style={{
                        left: `${cloud.x}%`,
                        top: `${cloud.y}px`,
                        '--cloud-size': `${cloud.size}px`,
                        '--cloud-duration': `${3.8 + (index % 4) * 0.4}s`,
                        '--cloud-delay': `${-0.6 * index}s`
                    } as React.CSSProperties}
                >
                    <svg viewBox="0 0 48 24" aria-hidden="true">
                    <path fill="#a9e8f4" d="M6 10h6V5h6V2h12v3h6v5h6v5h6v6H0v-6h6z" />
                    <path fill="#e9fbff" d="M6 10h6V5h6V2h12v3h6v5h6v5h6v4H6z" />
                    <path fill="#ffffff" d="M12 10h6V5h12v5h6v5h6v4H6v-4h6z" />
                    <path fill="#d2f3fa" d="M0 15h6v5h36v-5h6v6H0z" />
                    <path fill="#83cddd" d="M6 20h36v2H6z M12 22h24v2H12z" />
                    <path fill="#f8ffff" d="M18 2h12v3H18z M12 5h6v5h-6z M30 5h6v5h-6z" />
                </svg>
                </div>
            ))}
                        <div className="pixel-sun">
                <img className="pixel-sun-ball" src="data:image/png;base64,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" alt="" />
                <img className="pixel-sun-ray" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAiwAAAB7CAYAAABXY9uPAAAEIUlEQVR42u3dQW7bMBAFUKnwkeL7HyA9k919UQyLYcbkSO9tgzgxJUvfAj7nPJJe38f7PP/9s/PrOA8AgB/yyxIAAAILAIDAAgAILAAAAgsAgMACADR3RvXkMOk8j/P9toAAQD1PWAAAgQUAQGABAAQWAACBBQBAYAEAugsLze/fR5visgnRAPwt2roje98YbQfiflTDExYAQGABABBYAACBBQBAYAEAEFgAgO7S05rDF/3K16WjKdDZmrXJ0sAdZa+1FX/vf+4N2ddtddMtqDzfpWbtCQsAILAAAAgsAIDAAgAgsAAACCwAgMACAFDsEf0w6m5Hve8Vnfns/zrzugA/oWpvqhV7fmz3rbxgb6+qY93p3FtyLF0qAIDtw6clAAAEFgAAgQUAEFgAAAQWAIDY2a2itlXa26zyBdSaqYBm66xVtebo2l+1TQQ195SqrTuqjnX2fXrCAgDsH+gsAQAgsAAACCwAgMACACCwAADESqY1dxO9z2wVccUUVWD+s7ub13f+fVRNga641mbvKaNraad7VXSsZ+4ZFfe4FTxhAQAEFgAAgQUAEFgAAAQWAACBBQDoLl2Tyk76nHnd2xyU5PqN1k6Vmm52q1zuttXD6DPdqrK6oGZ9lWM9c+2fmUD+6fzgCQsAsH+otQQAgMACACCwAAACCwCAwAIAILAAAM090knn+fk9PTqNyK7a86Tqfa7o4nMf2X0rOn3mV1wvVqzBzH4p2b1EZs6DiuvX6P4X/U/ZNZg51tnffX3v9RnzhAUA2J7AAgAILAAAAgsAILAAAAgsAAAD5x3e5IpR4Fse7M1GjLPmnO5UoaXw22ryc52tHzPH1h2esAAAHUK2JQAABBYAAIEFABBYAAAEFgCAmAraoa45TLUT01nTJ2bRlN6KKt7MhNrs6644Jqw5p20rQMf7X8W11hMWAGD/L8+WAAAQWAAABBYAQGABABBYAABipjUfNRXaUaVL9XTipF0wJZTJb0YFNeyqz5iJwzB/vVRrBgDu+cXHEgAAAgsAgMACAAgsAAACCwBATH1vQlSXXlFrHk11vUptd6Yut9saVE2l3m3dR1sLfHp9TECGfjxhAQAEFgAAgQUAEFgAAAQWAACBBQAQWAAAitmH5UJGe11k99HI7jdTtY9I9Dez+31Q/M0oue/JzDlUMd4eWHgdsQQAgMACACCwAAACCwCAwAIAILAAAM2p/V2ISu+4PltRta6qz0b/a/Q+V9TJAcqv75YAABBYAAAEFgBAYAEAEFgAAAQWAKC5hyW4UPp8xrXTqO6araxWVWgjM9OaV0yX3o16MtDyHmcJAACBBQBAYAEABBYAAIEFAEBgAQCaU29kS9mKcdW05hUTmWfeJ8DVeMICAAgsAAACCwAgsAAACCwAAAILACCwAAAU+wOO54eHCvsePgAAAABJRU5ErkJggg==" alt="" /><img className="pixel-sun-ray" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAiwAAAB7CAYAAABXY9uPAAAEIUlEQVR42u3dQW7bMBAFUKnwkeL7HyA9k919UQyLYcbkSO9tgzgxJUvfAj7nPJJe38f7PP/9s/PrOA8AgB/yyxIAAAILAIDAAgAILAAAAgsAgMACADR3RvXkMOk8j/P9toAAQD1PWAAAgQUAQGABAAQWAACBBQBAYAEAugsLze/fR5visgnRAPwt2roje98YbQfiflTDExYAQGABABBYAACBBQBAYAEAEFgAgO7S05rDF/3K16WjKdDZmrXJ0sAdZa+1FX/vf+4N2ddtddMtqDzfpWbtCQsAILAAAAgsAIDAAgAgsAAACCwAgMACAFDsEf0w6m5Hve8Vnfns/zrzugA/oWpvqhV7fmz3rbxgb6+qY93p3FtyLF0qAIDtw6clAAAEFgAAgQUAEFgAAAQWAIDY2a2itlXa26zyBdSaqYBm66xVtebo2l+1TQQ195SqrTuqjnX2fXrCAgDsH+gsAQAgsAAACCwAgMACACCwAADESqY1dxO9z2wVccUUVWD+s7ub13f+fVRNga641mbvKaNraad7VXSsZ+4ZFfe4FTxhAQAEFgAAgQUAEFgAAAQWAACBBQDoLl2Tyk76nHnd2xyU5PqN1k6Vmm52q1zuttXD6DPdqrK6oGZ9lWM9c+2fmUD+6fzgCQsAsH+otQQAgMACACCwAAACCwCAwAIAILAAAM090knn+fk9PTqNyK7a86Tqfa7o4nMf2X0rOn3mV1wvVqzBzH4p2b1EZs6DiuvX6P4X/U/ZNZg51tnffX3v9RnzhAUA2J7AAgAILAAAAgsAILAAAAgsAAAD5x3e5IpR4Fse7M1GjLPmnO5UoaXw22ryc52tHzPH1h2esAAAHUK2JQAABBYAAIEFABBYAAAEFgCAmAraoa45TLUT01nTJ2bRlN6KKt7MhNrs6644Jqw5p20rQMf7X8W11hMWAGD/L8+WAAAQWAAABBYAQGABABBYAABipjUfNRXaUaVL9XTipF0wJZTJb0YFNeyqz5iJwzB/vVRrBgDu+cXHEgAAAgsAgMACAAgsAAACCwBATH1vQlSXXlFrHk11vUptd6Yut9saVE2l3m3dR1sLfHp9TECGfjxhAQAEFgAAgQUAEFgAAAQWAACBBQAQWAAAitmH5UJGe11k99HI7jdTtY9I9Dez+31Q/M0oue/JzDlUMd4eWHgdsQQAgMACACCwAAACCwCAwAIAILAAAM2p/V2ISu+4PltRta6qz0b/a/Q+V9TJAcqv75YAABBYAAAEFgBAYAEAEFgAAAQWAKC5hyW4UPp8xrXTqO6araxWVWgjM9OaV0yX3o16MtDyHmcJAACBBQBAYAEABBYAAIEFAEBgAQCaU29kS9mKcdW05hUTmWfeJ8DVeMICAAgsAAACCwAgsAAACCwAAAILACCwAAAU+wOO54eHCvsePgAAAABJRU5ErkJggg==" alt="" /><img className="pixel-sun-ray" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAiwAAAB7CAYAAABXY9uPAAAEIUlEQVR42u3dQW7bMBAFUKnwkeL7HyA9k919UQyLYcbkSO9tgzgxJUvfAj7nPJJe38f7PP/9s/PrOA8AgB/yyxIAAAILAIDAAgAILAAAAgsAgMACADR3RvXkMOk8j/P9toAAQD1PWAAAgQUAQGABAAQWAACBBQBAYAEAugsLze/fR5visgnRAPwt2roje98YbQfiflTDExYAQGABABBYAACBBQBAYAEAEFgAgO7S05rDF/3K16WjKdDZmrXJ0sAdZa+1FX/vf+4N2ddtddMtqDzfpWbtCQsAILAAAAgsAIDAAgAgsAAACCwAgMACAFDsEf0w6m5Hve8Vnfns/zrzugA/oWpvqhV7fmz3rbxgb6+qY93p3FtyLF0qAIDtw6clAAAEFgAAgQUAEFgAAAQWAIDY2a2itlXa26zyBdSaqYBm66xVtebo2l+1TQQ195SqrTuqjnX2fXrCAgDsH+gsAQAgsAAACCwAgMACACCwAADESqY1dxO9z2wVccUUVWD+s7ub13f+fVRNga641mbvKaNraad7VXSsZ+4ZFfe4FTxhAQAEFgAAgQUAEFgAAAQWAACBBQDoLl2Tyk76nHnd2xyU5PqN1k6Vmm52q1zuttXD6DPdqrK6oGZ9lWM9c+2fmUD+6fzgCQsAsH+otQQAgMACACCwAAACCwCAwAIAILAAAM090knn+fk9PTqNyK7a86Tqfa7o4nMf2X0rOn3mV1wvVqzBzH4p2b1EZs6DiuvX6P4X/U/ZNZg51tnffX3v9RnzhAUA2J7AAgAILAAAAgsAILAAAAgsAAAD5x3e5IpR4Fse7M1GjLPmnO5UoaXw22ryc52tHzPH1h2esAAAHUK2JQAABBYAAIEFABBYAAAEFgCAmAraoa45TLUT01nTJ2bRlN6KKt7MhNrs6644Jqw5p20rQMf7X8W11hMWAGD/L8+WAAAQWAAABBYAQGABABBYAABipjUfNRXaUaVL9XTipF0wJZTJb0YFNeyqz5iJwzB/vVRrBgDu+cXHEgAAAgsAgMACAAgsAAACCwBATH1vQlSXXlFrHk11vUptd6Yut9saVE2l3m3dR1sLfHp9TECGfjxhAQAEFgAAgQUAEFgAAAQWAACBBQAQWAAAitmH5UJGe11k99HI7jdTtY9I9Dez+31Q/M0oue/JzDlUMd4eWHgdsQQAgMACACCwAAACCwCAwAIAILAAAM2p/V2ISu+4PltRta6qz0b/a/Q+V9TJAcqv75YAABBYAAAEFgBAYAEAEFgAAAQWAKC5hyW4UPp8xrXTqO6araxWVWgjM9OaV0yX3o16MtDyHmcJAACBBQBAYAEABBYAAIEFAEBgAQCaU29kS9mKcdW05hUTmWfeJ8DVeMICAAgsAAACCwAgsAAACCwAAAILACCwAAAU+wOO54eHCvsePgAAAABJRU5ErkJggg==" alt="" /><img className="pixel-sun-ray" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAiwAAAB7CAYAAABXY9uPAAAEIUlEQVR42u3dQW7bMBAFUKnwkeL7HyA9k919UQyLYcbkSO9tgzgxJUvfAj7nPJJe38f7PP/9s/PrOA8AgB/yyxIAAAILAIDAAgAILAAAAgsAgMACADR3RvXkMOk8j/P9toAAQD1PWAAAgQUAQGABAAQWAACBBQBAYAEAugsLze/fR5visgnRAPwt2roje98YbQfiflTDExYAQGABABBYAACBBQBAYAEAEFgAgO7S05rDF/3K16WjKdDZmrXJ0sAdZa+1FX/vf+4N2ddtddMtqDzfpWbtCQsAILAAAAgsAIDAAgAgsAAACCwAgMACAFDsEf0w6m5Hve8Vnfns/zrzugA/oWpvqhV7fmz3rbxgb6+qY93p3FtyLF0qAIDtw6clAAAEFgAAgQUAEFgAAAQWAIDY2a2itlXa26zyBdSaqYBm66xVtebo2l+1TQQ195SqrTuqjnX2fXrCAgDsH+gsAQAgsAAACCwAgMACACCwAADESqY1dxO9z2wVccUUVWD+s7ub13f+fVRNga641mbvKaNraad7VXSsZ+4ZFfe4FTxhAQAEFgAAgQUAEFgAAAQWAACBBQDoLl2Tyk76nHnd2xyU5PqN1k6Vmm52q1zuttXD6DPdqrK6oGZ9lWM9c+2fmUD+6fzgCQsAsH+otQQAgMACACCwAAACCwCAwAIAILAAAM090knn+fk9PTqNyK7a86Tqfa7o4nMf2X0rOn3mV1wvVqzBzH4p2b1EZs6DiuvX6P4X/U/ZNZg51tnffX3v9RnzhAUA2J7AAgAILAAAAgsAILAAAAgsAAAD5x3e5IpR4Fse7M1GjLPmnO5UoaXw22ryc52tHzPH1h2esAAAHUK2JQAABBYAAIEFABBYAAAEFgCAmAraoa45TLUT01nTJ2bRlN6KKt7MhNrs6644Jqw5p20rQMf7X8W11hMWAGD/L8+WAAAQWAAABBYAQGABABBYAABipjUfNRXaUaVL9XTipF0wJZTJb0YFNeyqz5iJwzB/vVRrBgDu+cXHEgAAAgsAgMACAAgsAAACCwBATH1vQlSXXlFrHk11vUptd6Yut9saVE2l3m3dR1sLfHp9TECGfjxhAQAEFgAAgQUAEFgAAAQWAACBBQAQWAAAitmH5UJGe11k99HI7jdTtY9I9Dez+31Q/M0oue/JzDlUMd4eWHgdsQQAgMACACCwAAACCwCAwAIAILAAAM2p/V2ISu+4PltRta6qz0b/a/Q+V9TJAcqv75YAABBYAAAEFgBAYAEAEFgAAAQWAKC5hyW4UPp8xrXTqO6araxWVWgjM9OaV0yX3o16MtDyHmcJAACBBQBAYAEABBYAAIEFAEBgAQCaU29kS9mKcdW05hUTmWfeJ8DVeMICAAgsAAACCwAgsAAACCwAAAILACCwAAAU+wOO54eHCvsePgAAAABJRU5ErkJggg==" alt="" /><img className="pixel-sun-ray" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAiwAAAB7CAYAAABXY9uPAAAEIUlEQVR42u3dQW7bMBAFUKnwkeL7HyA9k919UQyLYcbkSO9tgzgxJUvfAj7nPJJe38f7PP/9s/PrOA8AgB/yyxIAAAILAIDAAgAILAAAAgsAgMACADR3RvXkMOk8j/P9toAAQD1PWAAAgQUAQGABAAQWAACBBQBAYAEAugsLze/fR5visgnRAPwt2roje98YbQfiflTDExYAQGABABBYAACBBQBAYAEAEFgAgO7S05rDF/3K16WjKdDZmrXJ0sAdZa+1FX/vf+4N2ddtddMtqDzfpWbtCQsAILAAAAgsAIDAAgAgsAAACCwAgMACAFDsEf0w6m5Hve8Vnfns/zrzugA/oWpvqhV7fmz3rbxgb6+qY93p3FtyLF0qAIDtw6clAAAEFgAAgQUAEFgAAAQWAIDY2a2itlXa26zyBdSaqYBm66xVtebo2l+1TQQ195SqrTuqjnX2fXrCAgDsH+gsAQAgsAAACCwAgMACACCwAADESqY1dxO9z2wVccUUVWD+s7ub13f+fVRNga641mbvKaNraad7VXSsZ+4ZFfe4FTxhAQAEFgAAgQUAEFgAAAQWAACBBQDoLl2Tyk76nHnd2xyU5PqN1k6Vmm52q1zuttXD6DPdqrK6oGZ9lWM9c+2fmUD+6fzgCQsAsH+otQQAgMACACCwAAACCwCAwAIAILAAAM090knn+fk9PTqNyK7a86Tqfa7o4nMf2X0rOn3mV1wvVqzBzH4p2b1EZs6DiuvX6P4X/U/ZNZg51tnffX3v9RnzhAUA2J7AAgAILAAAAgsAILAAAAgsAAAD5x3e5IpR4Fse7M1GjLPmnO5UoaXw22ryc52tHzPH1h2esAAAHUK2JQAABBYAAIEFABBYAAAEFgCAmAraoa45TLUT01nTJ2bRlN6KKt7MhNrs6644Jqw5p20rQMf7X8W11hMWAGD/L8+WAAAQWAAABBYAQGABABBYAABipjUfNRXaUaVL9XTipF0wJZTJb0YFNeyqz5iJwzB/vVRrBgDu+cXHEgAAAgsAgMACAAgsAAACCwBATH1vQlSXXlFrHk11vUptd6Yut9saVE2l3m3dR1sLfHp9TECGfjxhAQAEFgAAgQUAEFgAAAQWAACBBQAQWAAAitmH5UJGe11k99HI7jdTtY9I9Dez+31Q/M0oue/JzDlUMd4eWHgdsQQAgMACACCwAAACCwCAwAIAILAAAM2p/V2ISu+4PltRta6qz0b/a/Q+V9TJAcqv75YAABBYAAAEFgBAYAEAEFgAAAQWAKC5hyW4UPp8xrXTqO6araxWVWgjM9OaV0yX3o16MtDyHmcJAACBBQBAYAEABBYAAIEFAEBgAQCaU29kS9mKcdW05hUTmWfeJ8DVeMICAAgsAAACCwAgsAAACCwAAAILACCwAAAU+wOO54eHCvsePgAAAABJRU5ErkJggg==" alt="" /><img className="pixel-sun-ray" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAiwAAAB7CAYAAABXY9uPAAAEIUlEQVR42u3dQW7bMBAFUKnwkeL7HyA9k919UQyLYcbkSO9tgzgxJUvfAj7nPJJe38f7PP/9s/PrOA8AgB/yyxIAAAILAIDAAgAILAAAAgsAgMACADR3RvXkMOk8j/P9toAAQD1PWAAAgQUAQGABAAQWAACBBQBAYAEAugsLze/fR5visgnRAPwt2roje98YbQfiflTDExYAQGABABBYAACBBQBAYAEAEFgAgO7S05rDF/3K16WjKdDZmrXJ0sAdZa+1FX/vf+4N2ddtddMtqDzfpWbtCQsAILAAAAgsAIDAAgAgsAAACCwAgMACAFDsEf0w6m5Hve8Vnfns/zrzugA/oWpvqhV7fmz3rbxgb6+qY93p3FtyLF0qAIDtw6clAAAEFgAAgQUAEFgAAAQWAIDY2a2itlXa26zyBdSaqYBm66xVtebo2l+1TQQ195SqrTuqjnX2fXrCAgDsH+gsAQAgsAAACCwAgMACACCwAADESqY1dxO9z2wVccUUVWD+s7ub13f+fVRNga641mbvKaNraad7VXSsZ+4ZFfe4FTxhAQAEFgAAgQUAEFgAAAQWAACBBQDoLl2Tyk76nHnd2xyU5PqN1k6Vmm52q1zuttXD6DPdqrK6oGZ9lWM9c+2fmUD+6fzgCQsAsH+otQQAgMACACCwAAACCwCAwAIAILAAAM090knn+fk9PTqNyK7a86Tqfa7o4nMf2X0rOn3mV1wvVqzBzH4p2b1EZs6DiuvX6P4X/U/ZNZg51tnffX3v9RnzhAUA2J7AAgAILAAAAgsAILAAAAgsAAAD5x3e5IpR4Fse7M1GjLPmnO5UoaXw22ryc52tHzPH1h2esAAAHUK2JQAABBYAAIEFABBYAAAEFgCAmAraoa45TLUT01nTJ2bRlN6KKt7MhNrs6644Jqw5p20rQMf7X8W11hMWAGD/L8+WAAAQWAAABBYAQGABABBYAABipjUfNRXaUaVL9XTipF0wJZTJb0YFNeyqz5iJwzB/vVRrBgDu+cXHEgAAAgsAgMACAAgsAAACCwBATH1vQlSXXlFrHk11vUptd6Yut9saVE2l3m3dR1sLfHp9TECGfjxhAQAEFgAAgQUAEFgAAAQWAACBBQAQWAAAitmH5UJGe11k99HI7jdTtY9I9Dez+31Q/M0oue/JzDlUMd4eWHgdsQQAgMACACCwAAACCwCAwAIAILAAAM2p/V2ISu+4PltRta6qz0b/a/Q+V9TJAcqv75YAABBYAAAEFgBAYAEAEFgAAAQWAKC5hyW4UPp8xrXTqO6araxWVWgjM9OaV0yX3o16MtDyHmcJAACBBQBAYAEABBYAAIEFAEBgAQCaU29kS9mKcdW05hUTmWfeJ8DVeMICAAgsAAACCwAgsAAACCwAAAILACCwAAAU+wOO54eHCvsePgAAAABJRU5ErkJggg==" alt="" /><img className="pixel-sun-ray" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAiwAAAB7CAYAAABXY9uPAAAEIUlEQVR42u3dQW7bMBAFUKnwkeL7HyA9k919UQyLYcbkSO9tgzgxJUvfAj7nPJJe38f7PP/9s/PrOA8AgB/yyxIAAAILAIDAAgAILAAAAgsAgMACADR3RvXkMOk8j/P9toAAQD1PWAAAgQUAQGABAAQWAACBBQBAYAEAugsLze/fR5visgnRAPwt2roje98YbQfiflTDExYAQGABABBYAACBBQBAYAEAEFgAgO7S05rDF/3K16WjKdDZmrXJ0sAdZa+1FX/vf+4N2ddtddMtqDzfpWbtCQsAILAAAAgsAIDAAgAgsAAACCwAgMACAFDsEf0w6m5Hve8Vnfns/zrzugA/oWpvqhV7fmz3rbxgb6+qY93p3FtyLF0qAIDtw6clAAAEFgAAgQUAEFgAAAQWAIDY2a2itlXa26zyBdSaqYBm66xVtebo2l+1TQQ195SqrTuqjnX2fXrCAgDsH+gsAQAgsAAACCwAgMACACCwAADESqY1dxO9z2wVccUUVWD+s7ub13f+fVRNga641mbvKaNraad7VXSsZ+4ZFfe4FTxhAQAEFgAAgQUAEFgAAAQWAACBBQDoLl2Tyk76nHnd2xyU5PqN1k6Vmm52q1zuttXD6DPdqrK6oGZ9lWM9c+2fmUD+6fzgCQsAsH+otQQAgMACACCwAAACCwCAwAIAILAAAM090knn+fk9PTqNyK7a86Tqfa7o4nMf2X0rOn3mV1wvVqzBzH4p2b1EZs6DiuvX6P4X/U/ZNZg51tnffX3v9RnzhAUA2J7AAgAILAAAAgsAILAAAAgsAAAD5x3e5IpR4Fse7M1GjLPmnO5UoaXw22ryc52tHzPH1h2esAAAHUK2JQAABBYAAIEFABBYAAAEFgCAmAraoa45TLUT01nTJ2bRlN6KKt7MhNrs6644Jqw5p20rQMf7X8W11hMWAGD/L8+WAAAQWAAABBYAQGABABBYAABipjUfNRXaUaVL9XTipF0wJZTJb0YFNeyqz5iJwzB/vVRrBgDu+cXHEgAAAgsAgMACAAgsAAACCwBATH1vQlSXXlFrHk11vUptd6Yut9saVE2l3m3dR1sLfHp9TECGfjxhAQAEFgAAgQUAEFgAAAQWAACBBQAQWAAAitmH5UJGe11k99HI7jdTtY9I9Dez+31Q/M0oue/JzDlUMd4eWHgdsQQAgMACACCwAAACCwCAwAIAILAAAM2p/V2ISu+4PltRta6qz0b/a/Q+V9TJAcqv75YAABBYAAAEFgBAYAEAEFgAAAQWAKC5hyW4UPp8xrXTqO6araxWVWgjM9OaV0yX3o16MtDyHmcJAACBBQBAYAEABBYAAIEFAEBgAQCaU29kS9mKcdW05hUTmWfeJ8DVeMICAAgsAAACCwAgsAAACCwAAAILACCwAAAU+wOO54eHCvsePgAAAABJRU5ErkJggg==" alt="" /><img className="pixel-sun-ray" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAiwAAAB7CAYAAABXY9uPAAAEIUlEQVR42u3dQW7bMBAFUKnwkeL7HyA9k919UQyLYcbkSO9tgzgxJUvfAj7nPJJe38f7PP/9s/PrOA8AgB/yyxIAAAILAIDAAgAILAAAAgsAgMACADR3RvXkMOk8j/P9toAAQD1PWAAAgQUAQGABAAQWAACBBQBAYAEAugsLze/fR5visgnRAPwt2roje98YbQfiflTDExYAQGABABBYAACBBQBAYAEAEFgAgO7S05rDF/3K16WjKdDZmrXJ0sAdZa+1FX/vf+4N2ddtddMtqDzfpWbtCQsAILAAAAgsAIDAAgAgsAAACCwAgMACAFDsEf0w6m5Hve8Vnfns/zrzugA/oWpvqhV7fmz3rbxgb6+qY93p3FtyLF0qAIDtw6clAAAEFgAAgQUAEFgAAAQWAIDY2a2itlXa26zyBdSaqYBm66xVtebo2l+1TQQ195SqrTuqjnX2fXrCAgDsH+gsAQAgsAAACCwAgMACACCwAADESqY1dxO9z2wVccUUVWD+s7ub13f+fVRNga641mbvKaNraad7VXSsZ+4ZFfe4FTxhAQAEFgAAgQUAEFgAAAQWAACBBQDoLl2Tyk76nHnd2xyU5PqN1k6Vmm52q1zuttXD6DPdqrK6oGZ9lWM9c+2fmUD+6fzgCQsAsH+otQQAgMACACCwAAACCwCAwAIAILAAAM090knn+fk9PTqNyK7a86Tqfa7o4nMf2X0rOn3mV1wvVqzBzH4p2b1EZs6DiuvX6P4X/U/ZNZg51tnffX3v9RnzhAUA2J7AAgAILAAAAgsAILAAAAgsAAAD5x3e5IpR4Fse7M1GjLPmnO5UoaXw22ryc52tHzPH1h2esAAAHUK2JQAABBYAAIEFABBYAAAEFgCAmAraoa45TLUT01nTJ2bRlN6KKt7MhNrs6644Jqw5p20rQMf7X8W11hMWAGD/L8+WAAAQWAAABBYAQGABABBYAABipjUfNRXaUaVL9XTipF0wJZTJb0YFNeyqz5iJwzB/vVRrBgDu+cXHEgAAAgsAgMACAAgsAAACCwBATH1vQlSXXlFrHk11vUptd6Yut9saVE2l3m3dR1sLfHp9TECGfjxhAQAEFgAAgQUAEFgAAAQWAACBBQAQWAAAitmH5UJGe11k99HI7jdTtY9I9Dez+31Q/M0oue/JzDlUMd4eWHgdsQQAgMACACCwAAACCwCAwAIAILAAAM2p/V2ISu+4PltRta6qz0b/a/Q+V9TJAcqv75YAABBYAAAEFgBAYAEAEFgAAAQWAKC5hyW4UPp8xrXTqO6araxWVWgjM9OaV0yX3o16MtDyHmcJAACBBQBAYAEABBYAAIEFAEBgAQCaU29kS9mKcdW05hUTmWfeJ8DVeMICAAgsAAACCwAgsAAACCwAAAILACCwAAAU+wOO54eHCvsePgAAAABJRU5ErkJggg==" alt="" />
            </div>
            <div className="pixel-grass">
                <div className="pixel-ground-bump bump-shape-one" style={{ left: '0%' }} />
                <div className="pixel-ground-bump bump-shape-three" style={{ left: '20%' }} />
                <div className="pixel-ground-bump bump-shape-two" style={{ left: '40%' }} />
                <div className="pixel-ground-bump bump-shape-five" style={{ left: '60%' }} />
                <div className="pixel-ground-bump bump-shape-four" style={{ left: '80%' }} />









                <img className="pixel-plant pixel-grass-strand" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARoAAAEhCAYAAACgDm/UAAAEUUlEQVR42u3d0W3bMBRAUarQJJpHQDyqCmgeraL89KMoUFoRw1CPPGeC1HYuXvooekpwwfJ7PaP8rMdrn9Lp9XnSa/fLrxBQm9AAQgMIDYDQAEIDCA2A0ABCAyA0gNAAQgMgNMATzF4CuGbZ1jNNXgcTDSA0gNAACA0gNABCAwgN0CnnaOCPXr7JwEQDCA2A0ABCAyA0gNAAQgMgNIDQAEIDIDSA0AAIDdDIME9v93SD/fGxu4v/7ufAE9omGkBoAIQGEBpAaACEBgjK5eQB3V3RWovT6nNgogGEBhAaAKEBhAYQGoBy1tvQoacdZTDRAEIDCA2A0ABCAwgNgNAAAThHM5Dc9RKukMBEAwgNgNAAQgMIDYDQAM82zEpz2dYzWeDSkUhHEkw0gNAAQgMgNIDQAEIDUM7T2/BgvTxVb6IBhAYQGgChAYQGEBqAcp5nfiN3oTfUlltvR/psmmgAoQGEBkBooFuB/vdQaAChAYQG4C3naAr5dgUw0QBCAwgNgNAAQgMgNMBPsJityBUTYKIBhAYQGgChAYQGEBqA72K93YjVNyYaAKEBhAZAaAChAYQG4CustwOyGsdEAyA0gNAAQgMgNIDQAEIDIDSA0AAIDSA0gNAACA0gNMCIXBPRGVdI0MrxsU8mGsCfToDQAAgNIDSA0ADUMy/bevay5M6t14ALv0OvfUoVDkiYaAB/OgFCAyA0gNAAQgNQbu7pH5N7crnW2g6iaXEMxEQDCA0gNABCAwgNIDQA5eZR/qHLdu/Sbk+Eg4kGEBoAoQGEBhAaAKEBhAYYwtTTtyC0EOn6idw1GnT2uXzY+S8TDSA0gNAACA0gNIDQAJSbvQRlctdPuGKCmiIdrTDRAEIDCA2A0ABCAwgNQDnr7YpyT0tbfWOiARAaQGgAhAYQGkBoAL6iaMXqsus6aj2V6/0K+Fno5BiEiQYQGkBoAIQGEBpAaACEBgig2o7emY167p6t8J6M816baAB/OgEIDSA0AEIDCA3Qn8etzpZtPZPvB7gttw613o71fploAIQGEBpAaACEBhAagL/NT/uBjld+3WdFCyYaAKEBhAYQGgChAYQGGFFXT45afRONp7cBhAYQGgChAYQGEBqAq4a5Btyl57QyygrbRAMIDSA0AEIDCA0gNABCAwTnZElyvQR1OUdjogGEBhAaAKEBhAYQGoDvYL39htU3V1hhm2gAoQGEBkBoAKEBhMZLAAgNIDQAQgMIDSA0AEIDCA2Ap7dLLdt6ehXx9LaJBhAaQGgAhAYQGkBovASA0ADh2f034tsV4jle+5S8ayYaQGgAoQEQGkBoAIQGEBpAaACEBhAaQGgAhAYQGoD/mb0EbeRuzffNCphoAIQGEBpAaACEBhAagH9ZopJSGuey9NyxAkw0gNAACA0gNIDQAAgNIDTA0FwTQUjOw5hoAIQGEBpAaACEBhAaQGgAhAYQGgChAYQGEBoAoQEe5xO/d6FqbnQGgQAAAABJRU5ErkJggg==" alt="" style={{ left: '10%', width: '28px', height: '20px' }} />
                <img className="pixel-plant pixel-grass-strand" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAVsAAACRCAYAAABtyxuLAAACT0lEQVR42u3dwbGCQBBFUcciGWMwIiMiImIgHN3iBgpkpHvmnAj+V7zVi1dabgALz9fj3cL/MY1zifT33D1aAGILILYAiC2A2AKILQBiC5DN4CWop5W94pZoe0b6efZctgCILYDYAogtAGILILYA/TL94mdHZ0YmYyZaLlsAxBZAbAEQWwCxBRBbAI4y/eIyW7OnVqZh5l24bAHEFkBsARBbALEFEFsAzmf6RVhrk6krZmEmXLhsAcQWALEFEFsAsQVAbAHiMP0ipRqzMNMuXLYAYguA2AKILYDYAiC2AGILwELxEtRjtwl1ZfoFZpctgNgCiC0AYgsgtgBiC8C5innStmjzEu8ZPkMuWwDEFkBsAcQWALEFEFuA3pl+BVRrJuO9Juqz6bIFQGwBxBYAsQUQWwCxBWAv06+OrM12PAeeA1y2AGILgNgCiC2A2AIgtgBiC8AXO1tIyl7WZQuA2AKILYDYAiC2AGIL0DPTL4Adjk7uXLYAfyC2AGILILYAiC2A2AJ0xfQLwGULILYAiC2A2AKILQBiC5BOuB+MM0UDXLYAiC2A2AKILQBiCyC2AIgtQADFS2DbC7hsAcQWALEFEFsAsQVAbAGyMf2qyKQMcNkCiC2A2AIgtgBiCyC2ANRh+hWQyRi4bAEQWwCxBRBbAMQWQGwBWGf61RizsXqmcfZ58by7bAHEFkBsARBbALEFQGwBghi8BEBWmeZ4LlsAsQUQWwDEFkBsAcQWALEFSMdXxnWkpa9f9HWHuGwBEFsAsQUQWwDEFkBsAfr2AfHfWxldMXB1AAAAAElFTkSuQmCC" alt="" style={{ left: '50%', width: '30px', height: '18px' }} />
                <img className="pixel-plant pixel-grass-strand" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAARoAAAEhCAYAAACgDm/UAAAEUUlEQVR42u3d0W3bMBRAUarQJJpHQDyqCmgeraL89KMoUFoRw1CPPGeC1HYuXvooekpwwfJ7PaP8rMdrn9Lp9XnSa/fLrxBQm9AAQgMIDYDQAEIDCA2A0ABCAyA0gNAAQgMgNMATzF4CuGbZ1jNNXgcTDSA0gNAACA0gNABCAwgN0CnnaOCPXr7JwEQDCA2A0ABCAyA0gNAAQgMgNIDQAEIDIDSA0AAIDdDIME9v93SD/fGxu4v/7ufAE9omGkBoAIQGEBpAaACEBgjK5eQB3V3RWovT6nNgogGEBhAaAKEBhAYQGoBy1tvQoacdZTDRAEIDCA2A0ABCAwgNgNAAAThHM5Dc9RKukMBEAwgNgNAAQgMIDYDQAM82zEpz2dYzWeDSkUhHEkw0gNAAQgMgNIDQAEIDUM7T2/BgvTxVb6IBhAYQGgChAYQGEBqAcp5nfiN3oTfUlltvR/psmmgAoQGEBkBooFuB/vdQaAChAYQG4C3naAr5dgUw0QBCAwgNgNAAQgMgNMBPsJityBUTYKIBhAYQGgChAYQGEBqA72K93YjVNyYaAKEBhAZAaAChAYQG4CustwOyGsdEAyA0gNAAQgMgNIDQAEIDIDSA0AAIDSA0gNAACA0gNMCIXBPRGVdI0MrxsU8mGsCfToDQAAgNIDSA0ADUMy/bevay5M6t14ALv0OvfUoVDkiYaAB/OgFCAyA0gNAAQgNQbu7pH5N7crnW2g6iaXEMxEQDCA0gNABCAwgNIDQA5eZR/qHLdu/Sbk+Eg4kGEBoAoQGEBhAaAKEBhAYYwtTTtyC0EOn6idw1GnT2uXzY+S8TDSA0gNAACA0gNIDQAJSbvQRlctdPuGKCmiIdrTDRAEIDCA2A0ABCAwgNQDnr7YpyT0tbfWOiARAaQGgAhAYQGkBoAL6iaMXqsus6aj2V6/0K+Fno5BiEiQYQGkBoAIQGEBpAaACEBgig2o7emY167p6t8J6M816baAB/OgEIDSA0AEIDCA3Qn8etzpZtPZPvB7gttw613o71fploAIQGEBpAaACEBhAagL/NT/uBjld+3WdFCyYaAKEBhAYQGgChAYQGGFFXT45afRONp7cBhAYQGgChAYQGEBqAq4a5Btyl57QyygrbRAMIDSA0AEIDCA0gNABCAwTnZElyvQR1OUdjogGEBhAaAKEBhAYQGoDvYL39htU3V1hhm2gAoQGEBkBoAKEBhMZLAAgNIDQAQgMIDSA0AEIDCA2Ap7dLLdt6ehXx9LaJBhAaQGgAhAYQGkBovASA0ADh2f034tsV4jle+5S8ayYaQGgAoQEQGkBoAIQGEBpAaACEBhAaQGgAhAYQGoD/mb0EbeRuzffNCphoAIQGEBpAaACEBhAagH9ZopJSGuey9NyxAkw0gNAACA0gNIDQAAgNIDTA0FwTQUjOw5hoAIQGEBpAaACEBhAaQGgAhAYQGgChAYQGEBoAoQEe5xO/d6FqbnQGgQAAAABJRU5ErkJggg==" alt="" style={{ left: '90%', width: '27px', height: '20px' }} />

                <img className="pixel-plant pixel-flower" src="data:image/png;base64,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" alt="" style={{ left: '30%', width: '20px', height: '22px' }} />
                <img className="pixel-plant pixel-flower" src="data:image/png;base64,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" alt="" style={{ left: '70%', width: '20px', height: '22px' }} />
            </div>
            <div className="pixel-soil" />
        </div>
    </>
);

export const Splash = () => {
    const [screen, setScreen] = useState('title');
    const [guess, setGuess] = useState('');
    const [guessedSubreddits, setGuessedSubreddits] = useState<string[]>([]);
    const [duplicateShakeKey, setDuplicateShakeKey] = useState(0);
    const [showDuplicateToast, setShowDuplicateToast] = useState(false);
    const [incorrectGuesses, setIncorrectGuesses] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [won, setWon] = useState(false);
    const [shakeKey, setShakeKey] = useState(0);
    const [showConfetti, setShowConfetti] = useState(false);
    const [showWinModal, setShowWinModal] = useState(false);
    const [showLossModal, setShowLossModal] = useState(false);
    const [scoreCopied, setScoreCopied] = useState(false);

    const correctAnswer = PUZZLE_DATA.subreddit.toLowerCase();

    const maxIncorrectGuesses =
        correctAnswer.length + GAME_SETTINGS.guessesBeforeLetters;

    const totalGuesses = incorrectGuesses + 1;

    const copyScore = async () => {
        const scoreText = won
            ? `I solved today's Sub Detective! 🏆\nSolved in ${totalGuesses} ${totalGuesses === 1 ? 'guess' : 'guesses'}.`
            : `I didn't solve today's Sub Detective 😅\nUsed all ${maxIncorrectGuesses} guesses.`;

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(scoreText);
            } else {
                const textArea = document.createElement('textarea');
                textArea.value = scoreText;
                textArea.style.position = 'fixed';
                textArea.style.opacity = '0';
                document.body.appendChild(textArea);
                textArea.select();
                const copied = document.execCommand('copy');
                document.body.removeChild(textArea);
                if (!copied) throw new Error('Clipboard copy failed');
            }

            setScoreCopied(true);
            window.setTimeout(() => setScoreCopied(false), 1800);
        } catch (error) {
            console.error('Unable to copy score:', error);
            setScoreCopied(false);
        }
    };

    const checkGuess = () => {
        const cleanedGuess = guess
            .trim()
            .toLowerCase()
            .replace(/^r\//, '');

        if (!cleanedGuess || gameOver) return;

        if (guessedSubreddits.includes(cleanedGuess)) {
            setDuplicateShakeKey((previous) => previous + 1);
            setShowDuplicateToast(true);
            window.setTimeout(() => setShowDuplicateToast(false), 2000);
            return;
        }

        setGuessedSubreddits((previous) => [...previous, cleanedGuess]);

        if (cleanedGuess === correctAnswer) {
            setWon(true);
            setGameOver(true);
            setShowConfetti(true);
            setGuess('');

            setTimeout(() => {
                setShowConfetti(false);
                setShowWinModal(true);
            }, 1800);
        } else {
            const newIncorrectGuesses = incorrectGuesses + 1;

            setIncorrectGuesses(newIncorrectGuesses);
            setShakeKey((previous) => previous + 1);

            if (newIncorrectGuesses >= maxIncorrectGuesses) {
                setGameOver(true);
                setShowLossModal(true);
            }

            setGuess('');
        }
    };

    const getSubredditHint = () => {
        if (won || incorrectGuesses >= maxIncorrectGuesses) {
            return correctAnswer;
        }

        const lettersRevealed = Math.max(
            0,
            incorrectGuesses - GAME_SETTINGS.guessesBeforeLetters
        );

        const revealed = correctAnswer.slice(0, lettersRevealed);
        const hidden = '_'.repeat(correctAnswer.length - lettersRevealed);

        return revealed + hidden;
    };

    const subredditHint = getSubredditHint();

    // ==========================================
    // GAME SCREEN
    // ==========================================

    if (screen === 'game') {
        return (
            <div className="relative isolate flex flex-col h-screen overflow-hidden bg-[#65c9f2] text-black p-3 sm:p-4 gap-3">

                <PixelBackground />

                <style>{`
                    .red-flash {
                        position: absolute;
                        inset: 0;
                        z-index: 10;
                        pointer-events: none;
                        animation: red-flash 450ms ease-out;
                    }

                    @keyframes red-flash {
                        0%, 100% {
                            box-shadow: inset 0 0 0 transparent;
                        }

                        15% {
                            box-shadow:
                                inset 0 0 25px 10px rgba(180, 0, 0, 0.8),
                                inset 0 0 60px 25px rgba(220, 38, 38, 0.4),
                                inset 0 0 100px 45px rgba(220, 38, 38, 0.15);
                        }
                    }

                    .shake-content-a {
                        animation: shake-a 450ms ease-in-out;
                    }

                    .shake-content-b {
                        animation: shake-b 450ms ease-in-out;
                    }

                    .duplicate-guess-shake {
                        animation: duplicate-guess-shake 450ms ease-in-out;
                    }

                    @keyframes duplicate-guess-shake {
                        0%, 100% { transform: translateX(0); }
                        20%, 60% { transform: translateX(-6px); }
                        40%, 80% { transform: translateX(6px); }
                    }

                    .duplicate-guess-toast {
                        animation: duplicate-guess-toast 2s ease forwards;
                    }

                    @keyframes duplicate-guess-toast {
                        0% { opacity: 0; transform: translateY(-8px); }
                        12% { opacity: 1; transform: translateY(0); }
                        78% { opacity: 1; transform: translateY(0); }
                        100% { opacity: 0; transform: translateY(-5px); }
                    }

                    @keyframes shake-a {
                        0%, 100% { transform: translateX(0); }
                        15%, 45%, 75% { transform: translateX(-4px); }
                        30%, 60%, 90% { transform: translateX(4px); }
                    }

                    @keyframes shake-b {
                        0%, 100% { transform: translateX(0); }
                        15%, 45%, 75% { transform: translateX(-4px); }
                        30%, 60%, 90% { transform: translateX(4px); }
                    }

                    .confetti-piece {
                        position: absolute;
                        top: -20px;
                        width: 9px;
                        height: 15px;
                        border-radius: 2px;
                        animation: confetti-fall 1.8s ease-in forwards;
                    }

                    @keyframes confetti-fall {
                        0% {
                            transform: translateY(0) rotate(0deg);
                            opacity: 1;
                        }

                        100% {
                            transform: translateY(110vh) rotate(720deg);
                            opacity: 0;
                        }
                    }

                    .win-modal {
                        animation: modal-appear 300ms ease-out;
                    }

                    @keyframes modal-appear {
                        0% {
                            opacity: 0;
                            transform: scale(0.94) translateY(8px);
                        }

                        100% {
                            opacity: 1;
                            transform: scale(1) translateY(0);
                        }
                    }

                    .post-scroll {
                        scrollbar-width: thin;
                        scrollbar-color: rgba(0, 0, 0, 0.35) transparent;
                    }

                    .post-scroll::-webkit-scrollbar {
                        width: 5px;
                    }

                    .post-scroll::-webkit-scrollbar-track {
                        background: transparent;
                    }

                    .post-scroll::-webkit-scrollbar-thumb {
                        background: rgba(0, 0, 0, 0.35);
                        border-radius: 10px;
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .red-flash,
                        .shake-content-a,
                        .shake-content-b,
                        .duplicate-guess-shake,
                        .duplicate-guess-toast,
                        .confetti-piece,
                        .win-modal {
                            animation: none;
                        }
                    }
                `}</style>

                {/* Duplicate Guess Toast */}
                {showDuplicateToast && (
                    <div
                        key={duplicateShakeKey}
                        className="duplicate-guess-toast fixed top-5 left-0 right-0 z-50 mx-auto w-fit rounded-lg border-2 border-[#34536b] bg-[#fff4d6] px-4 py-2 text-sm font-bold text-[#172b20] shadow-lg whitespace-nowrap pointer-events-none"
                    >
                        You already guessed that!
                    </div>
                )}

                {/* Red Flash */}
                {shakeKey > 0 && (
                    <div
                        key={shakeKey}
                        className="red-flash"
                    />
                )}

                {/* Confetti */}
                {showConfetti && (
                    <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
                        {Array.from({ length: 65 }, (_, i) => (
                            <span
                                key={i}
                                className="confetti-piece"
                                style={{
                                    left: `${(i * 37) % 100}%`,
                                    animationDelay: `${(i % 10) * 0.035}s`,
                                    animationDuration: `${1.3 + (i % 8) * 0.12}s`,
                                    backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length]
                                }}
                            />
                        ))}
                    </div>
                )}

                {/* Shaking Game Contents */}
                <div
                    className={`relative z-10 flex flex-col flex-1 min-h-0 gap-3 ${
                        shakeKey > 0
                            ? shakeKey % 2 === 0
                                ? 'shake-content-a'
                                : 'shake-content-b'
                            : ''
                    }`}
                >

                    {/* Reddit Post - Scrollable */}
                    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain post-scroll border-2 border-[#34536b] rounded-xl p-3 sm:p-4 bg-[#fff4d6]">

                        <div className="flex flex-col gap-1">

                            {/* Author */}
                            <div className="flex items-center gap-2">
                                {PUZZLE_DATA.post.profilePicture && (
                                    <img
                                        src={PUZZLE_DATA.post.profilePicture}
                                        alt="Post author"
                                        className="w-8 h-8 rounded-full object-cover shrink-0"
                                    />
                                )}

                                <p
                                    className="font-semibold"
                                    style={{ fontSize: 'clamp(10px, 2.5vw, 13px)' }}
                                >
                                    u/{PUZZLE_DATA.post.username}
                                </p>
                            </div>

                            {/* Post Title */}
                            <h2
                                className="font-bold leading-snug break-words"
                                style={{ fontSize: 'clamp(14px, 3.5vw, 19px)' }}
                            >
                                {PUZZLE_DATA.post.title}
                            </h2>

                            {/* Post Content */}
                            <p
                                className="leading-relaxed whitespace-pre-wrap break-words"
                                style={{ fontSize: 'clamp(12px, 2.8vw, 15px)' }}
                            >
                                {PUZZLE_DATA.post.content}
                            </p>

                        </div>
                    </div>

                    {/* Hints Box */}
                    <div className="border-2 border-[#34536b] rounded-xl p-3 shrink-0 bg-[#fff4d6]">

                        <div className="flex items-center gap-3">

                            {/* Subreddit Icon */}
                            <div className="w-10 h-10 shrink-0 rounded-full border border-black overflow-hidden">
                                {PUZZLE_DATA.community.icon ? (
                                    <img
                                        src={PUZZLE_DATA.community.icon}
                                        alt="Subreddit icon"
                                        className={`w-full h-full object-cover ${
                                            incorrectGuesses >= GAME_SETTINGS.guessesForIcon || won
                                                ? ''
                                                : 'blur-sm select-none'
                                        }`}
                                    />
                                ) : (
                                    <div
                                        className={`w-full h-full ${
                                            incorrectGuesses >= GAME_SETTINGS.guessesForIcon || won
                                                ? 'bg-green-600'
                                                : 'bg-white'
                                        }`}
                                    />
                                )}
                            </div>

                            {/* Subreddit Name and Stats */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">

                                    {/* Subreddit Name - Left */}
                                    <span
                                        className="font-bold min-w-0 break-all"
                                        style={{ fontSize: 'clamp(12px, 1.2vw + 10px, 19px)' }}
                                    >
                                        r/{subredditHint}
                                    </span>

                                    {/* Community Stats - Right */}
                                    <div
                                        className="flex flex-col items-end shrink-0 font-bold"
                                        style={{ fontSize: 'clamp(10px, 1vw + 8px, 16px)' }}
                                    >
                                        <span>
                                            Weekly visitors:{' '}
                                            <span className={
                                                incorrectGuesses >= GAME_SETTINGS.guessesForStats || won
                                                    ? ''
                                                    : 'blur-sm select-none'
                                            }>
                                                {PUZZLE_DATA.community.weeklyVisitors}
                                            </span>
                                        </span>

                                        <span>
                                            Weekly contributors:{' '}
                                            <span className={
                                                incorrectGuesses >= GAME_SETTINGS.guessesForStats || won
                                                    ? ''
                                                    : 'blur-sm select-none'
                                            }>
                                                {PUZZLE_DATA.community.weeklyContributors}
                                            </span>
                                        </span>
                                    </div>

                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Guess Input */}
                    <form
                        key={duplicateShakeKey}
                        className={`flex items-center gap-2 shrink-0 ${duplicateShakeKey > 0 ? 'duplicate-guess-shake' : ''}`}
                        onSubmit={(e) => {
                            e.preventDefault();
                            checkGuess();
                        }}
                    >
                        <div className="flex items-center flex-1 min-w-0 border-2 border-[#34536b] rounded-xl px-4 py-3 bg-[#fff4d6]">
                            <span
                                className="text-black font-semibold mr-1"
                                style={{ fontSize: 'clamp(13px, 3.5vw, 16px)' }}
                            >
                                r/
                            </span>

                            <input
                                type="text"
                                value={guess}
                                onChange={(e) => setGuess(e.target.value)}
                                placeholder="Enter subreddit..."
                                disabled={gameOver}
                                className="flex-1 min-w-0 text-black font-semibold placeholder:text-gray-600 outline-none bg-transparent"
                                style={{ fontSize: 'clamp(13px, 3.5vw, 16px)' }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={gameOver}
                            className="px-4 sm:px-6 h-12 shrink-0 rounded-xl bg-[#268b48] border-2 border-[#195c38] text-white font-bold tracking-wide hover:bg-green-700 disabled:opacity-50"
                            style={{ fontSize: 'clamp(11px, 3vw, 14px)' }}
                        >
                            ENTER
                        </button>
                    </form>

                </div>

                {/* WIN POPUP */}
                {showWinModal && (
                    <div className="absolute inset-0 z-50 overflow-y-auto bg-black/70 p-3 flex items-center justify-center">
                        <div
                            className="win-modal relative my-auto w-full max-w-[340px] bg-[#fff4d6] text-[#172b20] rounded-xl shadow-2xl border-[3px] border-[#244b35] p-4 sm:p-5"
                            style={{
                                maxHeight: 'calc(100% - 12px)',
                                overflowY: 'auto',
                                boxShadow: '6px 6px 0 rgba(0,0,0,0.28)'
                            }}
                        >
                            <button
                                onClick={() => setShowWinModal(false)}
                                className="absolute top-2 right-3 text-2xl leading-none font-bold text-[#536357] hover:text-black"
                                aria-label="Close results"
                            >
                                ×
                            </button>

                            <div className="flex flex-col items-center text-center gap-2">
                                <div className="text-4xl leading-none" aria-hidden="true">🏆</div>

                                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                                    Congratulations!
                                </h2>

                                <p className="text-sm text-[#526258]">
                                    You figured out today's subreddit!
                                </p>

                                <div className="w-full mt-1 rounded-lg border-2 border-[#315c40] bg-[#fffdf7] px-3 py-2.5">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="min-w-0 flex-1 text-left">
                                            <p className="text-[10px] uppercase tracking-wider font-extrabold text-[#66746a]">Today's answer</p>
                                            <p className="text-lg font-black text-[#087d3b] truncate">r/{correctAnswer}</p>
                                        </div>
                                        <div className="h-10 w-px bg-[#d9ded6]" />
                                        <div className="shrink-0 text-center min-w-[76px]">
                                            <p className="text-[10px] uppercase tracking-wider font-extrabold text-[#66746a]">Solved in</p>
                                            <p className="text-xl leading-tight font-black">{totalGuesses}</p>
                                            <p className="text-[10px] text-[#66746a]">{totalGuesses === 1 ? 'guess' : 'guesses'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="w-full mt-1">
                                    <p className="font-extrabold text-sm">Share your result</p>
                                    <p className="text-xs text-[#526258] mt-1">Copy your score and paste it into the comments!</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={copyScore}
                                    className="w-full mt-1 rounded-lg border-2 border-[#164d2d] bg-[#07843d] hover:bg-[#066b32] text-white font-extrabold text-sm py-3 transition-colors shadow-[0_3px_0_#164d2d] active:translate-y-[2px] active:shadow-none"
                                >
                                    {scoreCopied ? '✓ COPIED!' : 'COPY SCORE'}
                                </button>

                                <button
                                    type="button"
                                    className="w-full rounded-lg border-2 border-[#315c40] bg-[#e7eddf] text-[#244b35] font-extrabold text-sm py-2.5 text-center"
                                >
                                    Explore r/{correctAnswer}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowWinModal(false)}
                                    className="text-xs text-[#66746a] underline underline-offset-2 mt-1 hover:text-black"
                                >
                                    Back to game
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* LOSS POPUP */}
                {showLossModal && (
                    <div className="absolute inset-0 z-50 overflow-y-auto bg-black/70 p-3 flex items-center justify-center">
                        <div
                            className="win-modal relative my-auto w-full max-w-[340px] bg-[#fff4d6] text-[#172b20] rounded-xl shadow-2xl border-[3px] border-[#244b35] p-4 sm:p-5"
                            style={{
                                maxHeight: 'calc(100% - 12px)',
                                overflowY: 'auto',
                                boxShadow: '6px 6px 0 rgba(0,0,0,0.28)'
                            }}
                        >
                            <button
                                onClick={() => setShowLossModal(false)}
                                className="absolute top-2 right-3 text-2xl leading-none font-bold text-[#536357] hover:text-black"
                                aria-label="Close results"
                            >
                                ×
                            </button>

                            <div className="flex flex-col items-center text-center gap-2">
                                <div className="text-4xl leading-none" aria-hidden="true">🌱</div>
                                <h2 className="text-xl sm:text-2xl font-black tracking-tight">Better luck tomorrow!</h2>
                                <p className="text-sm text-[#526258]">You ran out of guesses, but there's always another daily puzzle.</p>

                                <div className="w-full mt-1 rounded-lg border-2 border-[#315c40] bg-[#fffdf7] px-3 py-2.5">
                                    <p className="text-[10px] uppercase tracking-wider font-extrabold text-[#66746a]">Today's answer</p>
                                    <p className="text-lg font-black text-[#087d3b]">r/{correctAnswer}</p>
                                    <p className="text-xs text-[#66746a] mt-1">You used all {maxIncorrectGuesses} guesses</p>
                                </div>

                                <div className="w-full mt-1">
                                    <p className="font-extrabold text-sm">Share your result</p>
                                    <p className="text-xs text-[#526258] mt-1">Copy your result and paste it into the comments!</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={copyScore}
                                    className="w-full mt-1 rounded-lg border-2 border-[#164d2d] bg-[#07843d] hover:bg-[#066b32] text-white font-extrabold text-sm py-3 transition-colors shadow-[0_3px_0_#164d2d] active:translate-y-[2px] active:shadow-none"
                                >
                                    {scoreCopied ? '✓ COPIED!' : 'COPY SCORE'}
                                </button>

                                <button
                                    type="button"
                                    className="w-full rounded-lg border-2 border-[#315c40] bg-[#e7eddf] text-[#244b35] font-extrabold text-sm py-2.5 text-center"
                                >
                                    Explore r/{correctAnswer} ↗
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowLossModal(false)}
                                    className="text-xs text-[#66746a] underline underline-offset-2 mt-1 hover:text-black"
                                >
                                    Back to game
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        );
    }

    // ==========================================
    // TITLE SCREEN
    // ==========================================

    return (
        <div className="pixel-title-screen relative isolate flex flex-col justify-center items-center min-h-screen gap-6 bg-[#65c9f2] text-black px-6 overflow-hidden">
            <PixelBackground />

            <div className="relative z-10 flex flex-col items-center gap-6">

            <div className="flex flex-col items-center gap-3">
                <h1 className="pixel-game-title">
                    Sub Detective
                </h1>

            </div>

            <div className="flex flex-col items-center gap-3 bg-[#fff4d6] border-2 border-[#34536b] rounded-2xl p-6 w-full max-w-sm">
                <p className="pixel-card-label uppercase text-black">
                    Today's Challenge
                </p>

                <p className="pixel-card-copy text-black">
                    Can you figure out which community this post came from?
                </p>

                <div className="pixel-card-meta flex gap-3 mt-2 text-black">
                    <span>{maxIncorrectGuesses} guesses</span>
                    <span>•</span>
                    <span>Daily puzzle</span>
                </div>
            </div>

            <button
                className="pixel-play-button bg-[#268b48] border-2 border-[#195c38] text-white rounded-xl hover:bg-[#1d713d] transition-colors cursor-pointer"
                onClick={() => setScreen('game')}
            >
                Play Today's Game
            </button>

            <p className="pixel-footer text-black">
                A new challenge every day.
            </p>
            </div>

        </div>
    );
};

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Splash />
    </StrictMode>
);
