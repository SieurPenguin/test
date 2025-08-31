export function el(tag, props={}, ...children){
    const node = document.createElement(tag);
    Object.entries(props).forEach(([k,v]) => {
        if (k === 'class') node.className = v;
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'html') node.innerHTML = v;
        else if (v !== false && v != null) node.setAttribute(k, v);
    });
    for (const ch of children){
        if (ch == null) continue;
        node.append(ch.nodeType ? ch : document.createTextNode(String(ch)));
    }
    return node;
}
