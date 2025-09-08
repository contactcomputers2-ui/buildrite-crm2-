

import React, { useState, useEffect, useRef } from 'react';
import type { CrmStore } from '../hooks/useCrmStore';
import { getBotResponse } from '../services/geminiService';
import type { Campaign } from '../types';

interface Message {
    sender: 'user' | 'bot';
    text: string;
    command?: string;
}

interface Action {
    type: 'CREATE_CAMPAIGN' | 'GENERATE_COMMAND';
    payload: {
        // For CREATE_CAMPAIGN
        name?: string;
        targetRegionNames?: string[];
        targetStoreNames?: string[];
        targetGroupNames?: string[];
        templateName?: string;
        // For GENERATE_COMMAND
        command?: string;
    };
}

const CodeBlock: React.FC<{ command: string }> = ({ command }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(command).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };
    return (
        <div className="bg-slate-700 text-white mt-2 p-3 rounded-md flex items-center justify-between font-mono text-sm">
            <pre><code>{command}</code></pre>
            <button onClick={handleCopy} className="bg-slate-500 text-white px-3 py-1 text-xs rounded-md font-semibold hover:bg-slate-600 whitespace-nowrap">
                {copied ? 'Copied!' : 'Copy'}
            </button>
        </div>
    );
};

const BotView: React.FC<CrmStore> = ({ 
    regions, 
    templates, 
    campaigns, 
    addCampaign, 
    getRecipientContacts,
    contactGroups,
    allStores,
}) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [pendingAction, setPendingAction] = useState<Action | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMessages([{
            sender: 'bot',
            text: "Hello! I'm your CRM assistant. I can help you create campaign drafts or generate 'mudslide' commands. What would you like to do?"
        }]);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const findItemByName = <T extends { name: string; id: string; }>(items: T[], name: string): T | undefined => {
        if (!name) return undefined;
        return items.find(item => item.name.toLowerCase() === name.toLowerCase());
    }

    const handleConfirmAction = async (confirm: boolean) => {
        const currentAction = pendingAction;
        setPendingAction(null);
        if (!confirm || !currentAction) {
            setMessages(prev => [...prev, { sender: 'bot', text: 'Okay, action cancelled. What would you like to do next?' }]);
            return;
        }

        if (currentAction.type === 'CREATE_CAMPAIGN') {
            setIsLoading(true);
            const { name, targetRegionNames, targetStoreNames, targetGroupNames, templateName } = currentAction.payload;

            if (!name || !templateName) {
                setMessages(prev => [...prev, { sender: 'bot', text: `I'm missing some required information (like campaign name or template). Action cancelled.` }]);
                setIsLoading(false);
                return;
            }
            
            const template = findItemByName(templates, templateName);
            if (!template) {
                 setMessages(prev => [...prev, { sender: 'bot', text: `Sorry, I couldn't find a template named "${templateName}". Action cancelled.` }]);
                 setIsLoading(false);
                 return;
            }

            const partialCampaign: Partial<Campaign> = {
                target: {
                    regionIds: targetRegionNames?.map((n: string) => findItemByName(regions, n)?.id).filter(Boolean) as string[] || [],
                    storeIds: targetStoreNames?.map((n: string) => findItemByName(allStores, n)?.id).filter(Boolean) as string[] || [],
                    groupIds: targetGroupNames?.map((n: string) => findItemByName(contactGroups, n)?.id).filter(Boolean) as string[] || [],
                    contactIds: [],
                }
            };

            const masterContactListIds = getRecipientContacts(partialCampaign).map(c => c.id);
            
            if (masterContactListIds.length === 0) {
                 setMessages(prev => [...prev, { sender: 'bot', text: `The audience you selected has no contacts. Please try again with a different target. Action cancelled.` }]);
                 setIsLoading(false);
                 return;
            }

            const campaignData = {
                name,
                target: partialCampaign.target,
                templateId: template.id,
                masterContactListIds,
                marketingAssetId: null,
            };

            addCampaign(campaignData);
            setMessages(prev => [...prev, { sender: 'bot', text: `Great! I've created the "${name}" campaign draft for you. It targets ${masterContactListIds.length} contacts. You can finalize it in the Campaigns view.` }]);
            setIsLoading(false);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim() || isLoading) return;

        const userMessage: Message = { sender: 'user', text: inputValue };
        const newMessages: Message[] = [...messages, userMessage];
        setMessages(newMessages);
        setInputValue('');
        setIsLoading(true);

        try {
            // Check if the bot asked for info and provide context
            const lastBotMessage = messages.length > 0 ? messages[messages.length-1].text.toLowerCase() : '';
            let prompt = userMessage.text;

            if (lastBotMessage.includes("template")) {
                prompt += `\n\n[System note: Here are the available templates: ${templates.map(t => `"${t.name}"`).join(', ')}]`;
            }
            if (lastBotMessage.includes("region") || lastBotMessage.includes("store") || lastBotMessage.includes("audience")) {
                 prompt += `\n\n[System note: Available regions: ${regions.map(r => `"${r.name}"`).join(', ')}. Available stores: ${allStores.map(s => `"${s.name}"`).join(', ')}. Available groups: ${contactGroups.map(g => `"${g.name}"`).join(', ')}]`;
            }
            if (lastBotMessage.includes("group")) {
                 prompt += `\n\n[System note: Available contact groups: ${contactGroups.map(g => `"${g.name}"`).join(', ')}]`;
            }
            if (lastBotMessage.includes("which campaign")) {
                 prompt += `\n\n[System note: Existing campaigns: ${campaigns.map(c => `"${c.name}" (Status: ${c.status})`).join(', ')}]`;
            }

            const history = newMessages
              .map(m => ({
                  role: m.sender === 'user' ? 'user' : 'model',
                  parts: [{ text: m.sender === 'user' ? prompt : m.text }] // Pass augmented prompt for the last user message
              }));


            const responseJson = await getBotResponse(history.slice(1)); // Remove initial greeting from history
            
            let responseData;
            try {
                responseData = JSON.parse(responseJson.trim());
            } catch (parseError) {
                console.error("Failed to parse Gemini response:", responseJson);
                throw new Error("Received an invalid response from the assistant.");
            }

            const botMessage: Message = { sender: 'bot', text: responseData.reply };
            
            if (responseData.action) {
                if (responseData.action.type === 'GENERATE_COMMAND' && responseData.action.payload.command) {
                    botMessage.command = responseData.action.payload.command;
                }
                if (responseData.action.type === 'CREATE_CAMPAIGN' && responseData.requires_confirmation) {
                    setPendingAction(responseData.action);
                }
            }
            setMessages(prev => [...prev, botMessage]);

        } catch (error) {
            console.error("Error sending message to bot:", error);
            const errorMessage = error instanceof Error ? error.message : "Sorry, I ran into a problem.";
            setMessages(prev => [...prev, { sender: 'bot', text: errorMessage }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-lg shadow-md">
            <div className="flex-grow p-4 space-y-4 overflow-y-auto">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'bot' && <BotAvatar />}
                        <div className={`max-w-md lg:max-w-2xl px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-brand-orange text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                           <p className="whitespace-pre-wrap">{msg.text}</p>
                           {msg.command && <CodeBlock command={msg.command} />}
                        </div>
                    </div>
                ))}
                {isLoading && !pendingAction && (
                     <div className="flex items-end gap-2 justify-start">
                         <BotAvatar />
                         <div className="max-w-lg px-4 py-2 rounded-2xl bg-gray-200 text-gray-800 rounded-bl-none">
                           <div className="flex items-center space-x-1">
                               <div className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                               <div className="h-2 w-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                               <div className="h-2 w-2 bg-gray-500 rounded-full animate-bounce"></div>
                           </div>
                         </div>
                    </div>
                )}
                 {pendingAction && (
                    <div className="flex items-end gap-2 justify-start">
                        <BotAvatar />
                        <div className="max-w-lg px-4 py-3 rounded-2xl bg-gray-200 text-gray-800 rounded-bl-none">
                            <div className="flex gap-2">
                                <button onClick={() => handleConfirmAction(true)} disabled={isLoading} className="bg-green-600 text-white text-sm px-3 py-1 rounded-lg font-semibold hover:bg-green-700 disabled:bg-green-400">Yes, proceed</button>
                                <button onClick={() => handleConfirmAction(false)} disabled={isLoading} className="bg-red-600 text-white text-sm px-3 py-1 rounded-lg font-semibold hover:bg-red-700 disabled:bg-red-400">No, cancel</button>
                            </div>
                        </div>
                    </div>
                 )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t bg-gray-50 rounded-b-lg">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        placeholder={pendingAction ? "Please confirm or cancel above." : "Type your message..."}
                        disabled={isLoading || !!pendingAction}
                        className="flex-grow block w-full px-4 py-2 bg-white border border-gray-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-orange focus:border-transparent disabled:bg-gray-100"
                        autoFocus
                    />
                    <button type="submit" disabled={isLoading || !inputValue.trim() || !!pendingAction} className="bg-brand-orange text-white p-2 rounded-full font-semibold hover:bg-orange-700 disabled:bg-orange-300 disabled:cursor-not-allowed transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                    </button>
                </form>
            </div>
        </div>
    );
};

const BotAvatar = () => (
    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-brand-orange" viewBox="0 0 20 20" fill="currentColor">
             <path fillRule="evenodd" d="M10 2a8 8 0 100 16 8 8 0 000-16zM5.5 8.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5 0a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5 0a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6 13a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1z" clipRule="evenodd" />
        </svg>
    </div>
);


export default BotView;