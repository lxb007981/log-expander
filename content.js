(function() {
    console.log("Log Expander started...");

    /**
     * Waits for the count of elements matching a selector to increase.
     */
    function waitForNewNode(params) {
        return new Promise((resolve, reject) => {
            const { selector, parentNode, timeout = 5000 } = params;
    
            if (!parentNode) {
                return reject(new Error(`Parent node not found`));
            }
    
            // 1. Snapshot the current count of elements
            const initialCount = parentNode.querySelectorAll(selector).length;
    
            // 2. Create the observer
            const observer = new MutationObserver((mutations) => {
                // Check current count
                const currentCount = parentNode.querySelectorAll(selector).length;
    
                // If we have more items now than before, we found our new node
                if (currentCount > initialCount) {
                    observer.disconnect();
                    clearTimeout(timer);
                    // Return the last element added (usually the new one)
                    const allNodes = parentNode.querySelectorAll(selector);
                    resolve(allNodes[allNodes.length - 1]);
                }
            });
    
            // 3. Start observing
            observer.observe(parentNode, {
                childList: true,
                subtree: true
            });
    
            // 4. Timeout
            const timer = setTimeout(() => {
                observer.disconnect();
                reject(new Error(`Timeout waiting for new ${selector} (Count did not increase)`));
            }, timeout);
        });
    }
    
    // Utility to verify element visibility/existence (helper)
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    
    async function expandFourTimes() {
        for (let i = 0; i < 4; i += 1) {
            const parent = document.querySelector('#logDetails_select div div.devui-dropdown-menu ul ul');
            
            if(parent) {
                const lastLi = parent.querySelector('li:last-of-type');
                if(lastLi) lastLi.click();
            }
            await (sleep(200));
        }
    }
    
    async function expand100Times() {
        for (let i = 0; i < 100; i += 1) {
            const button = document.querySelector('#logDetails_seeMore_div');
    
            // If button is gone (end of list), stop
            if (!button || button.offsetParent === null) {
                break;
            }
    
            const parent = button.parentElement; 
            const waitPromise = waitForNewNode({
                parentNode: parent,
                selector: 'div.processLeft_height',
                timeout: 2000
            });
            button.click();
    
            try {
                await waitPromise;
            } catch (err) {
                console.error(err);
                break; 
            }
        }
    }
    
    async function scrollDown() {
        setTimeout(() => {
            const containerSplitter = document.getElementById('logDetails_splitterPane2');
            if(containerSplitter) {
                const container = containerSplitter.querySelector('div.pane-content');
                if(container) {
                    container.scrollTop = container.scrollHeight;
                }
            }
        }, 0);
    }
    
    // Execute logic
    (async () => {
        try {
            await expandFourTimes();
            await expand100Times();
            await scrollDown();
        } catch (e) {
            console.error("Global error", e);
        }
    })();

})();