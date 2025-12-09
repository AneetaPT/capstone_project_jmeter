/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8968537052810903, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9488666315234581, 500, 1500, "http://localhost:1080/cgi-bin/welcome.pl?signOff=true"], "isController": false}, {"data": [1.0, 500, 1500, "http://localhost:1080/webtours/header.html"], "isController": false}, {"data": [0.9507606084867894, 500, 1500, "http://localhost:1080/cgi-bin/nav.pl?page=menu&in=flights"], "isController": false}, {"data": [0.9483404710920771, 500, 1500, "http://localhost:1080/cgi-bin/reservations.pl?page=welcome"], "isController": false}, {"data": [0.0, 500, 1500, "Test"], "isController": true}, {"data": [0.9510768412656209, 500, 1500, "http://localhost:1080/cgi-bin/login.pl?intro=true"], "isController": false}, {"data": [0.9524760383386581, 500, 1500, "http://localhost:1080/cgi-bin/welcome.pl?page=search"], "isController": false}, {"data": [0.949829779609389, 500, 1500, "http://localhost:1080/cgi-bin/reservations.pl"], "isController": false}, {"data": [0.999867268383329, 500, 1500, "http://localhost:1080/WebTours/home.html"], "isController": false}, {"data": [0.9853709508881923, 500, 1500, "http://localhost:1080/webtours/"], "isController": false}, {"data": [0.950504246284501, 500, 1500, "http://localhost:1080/cgi-bin/nav.pl?in=home"], "isController": false}, {"data": [0.9535315985130112, 500, 1500, "http://localhost:1080/cgi-bin/login.pl"], "isController": false}, {"data": [0.9493754982726548, 500, 1500, "http://localhost:1080/cgi-bin/nav.pl?page=menu&in=home"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 52642, 0, 0.0, 299.02081987766263, 0, 36049, 254.0, 340.0, 363.0, 417.0, 87.74105371935264, 145.8497648189701, 53.10089723236162], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["http://localhost:1080/cgi-bin/welcome.pl?signOff=true", 3794, 0, 0.0, 284.07432788613613, 51, 1686, 230.0, 518.0, 788.5, 1062.1000000000004, 6.325199267117133, 6.328836407781963, 3.2490769672886834], "isController": false}, {"data": ["http://localhost:1080/webtours/header.html", 3794, 0, 0.0, 1.074591460200313, 0, 99, 0.0, 1.0, 1.0, 21.0, 6.3265282300895285, 6.219312627877078, 3.1817988657188545], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/nav.pl?page=menu&in=flights", 3747, 0, 0.0, 334.0936749399518, 79, 1575, 284.0, 484.2000000000003, 841.1999999999998, 1153.56, 6.282559233282976, 10.728397375748852, 3.423503957199122], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/reservations.pl?page=welcome", 3736, 0, 0.0, 380.78559957173513, 116, 1687, 322.0, 511.90000000000055, 944.0, 1261.2600000000002, 6.269392577079463, 27.671278329524043, 3.4224516119017774], "isController": false}, {"data": ["Test", 3710, 0, 0.0, 3792.3954177897594, 2526, 11864, 3214.0, 3916.0, 9565.349999999999, 10773.0, 6.183024182124226, 144.3172616759787, 52.45306907831692], "isController": true}, {"data": ["http://localhost:1080/cgi-bin/login.pl?intro=true", 3761, 0, 0.0, 338.30284498803564, 57, 1687, 289.0, 481.0000000000009, 810.7999999999993, 1203.1400000000003, 6.293707463925393, 7.090525110298855, 3.3804092823818026], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/welcome.pl?page=search", 3756, 0, 0.0, 328.1208732694361, 82, 1501, 281.0, 466.0, 816.2999999999993, 1150.0099999999989, 6.290962018065579, 5.176407542036054, 3.3973652304592434], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/reservations.pl", 11162, 0, 0.0, 372.94866511377927, 113, 1855, 317.0, 491.0, 942.0, 1221.3700000000008, 18.75783537066975, 41.1713493815939, 15.569169045286342], "isController": false}, {"data": ["http://localhost:1080/WebTours/home.html", 3767, 0, 0.0, 57.066365808335604, 0, 712, 56.0, 64.0, 68.0, 99.32000000000016, 6.292522972636629, 10.192437070594188, 3.3244677033168126], "isController": false}, {"data": ["http://localhost:1080/webtours/", 3828, 0, 0.0, 399.3719958202724, 0, 36049, 56.0, 64.0, 73.0, 12716.42, 6.382446604531737, 4.130180240967371, 3.1413604381679643], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/nav.pl?in=home", 3768, 0, 0.0, 333.6918789808916, 86, 2000, 286.0, 487.0999999999999, 781.0, 1105.62, 6.292616696476435, 10.779627476006059, 3.3490977534957587], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/login.pl", 3766, 0, 0.0, 283.1826872012738, 56, 1439, 237.0, 449.0, 757.6499999999996, 1090.6599999999999, 6.289402707148643, 6.354420435757409, 4.489798221607088], "isController": false}, {"data": ["http://localhost:1080/cgi-bin/nav.pl?page=menu&in=home", 3763, 0, 0.0, 332.054477810258, 87, 1590, 284.0, 506.5999999999999, 792.7999999999997, 1137.3600000000001, 6.289318687783713, 10.739794716546106, 3.408761593476524], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 52642, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
