document.addEventListener('DOMContentLoaded', function(){
    const container =  document.querySelector(".container");
    const content_container =  document.querySelector(".content-container");

    const searchButton = document.querySelector("#search-button");
    const searchText = document.querySelector(".searchText");
    const userInput = document.querySelector("#leetcode-Username");
    const analytics_section = document.querySelector(".analytics-section");

    const easy_circle = document.querySelector("#easy-circle"); 
    const medium_circle = document.querySelector("#medium-circle"); 
    const hard_circle = document.querySelector("#hard-circle"); 

    const circleText = document.querySelector(".category-text");
    const cardBox = document.querySelector(".cardBox");

    const searchCircle = document.querySelector(".searchCircle");   


    function validateUsername(userName){
        let validRegex = /^[a-zA-Z][a-zA-Z0-9_-]{2,29}$/;
        if(userName.trim() === ""){
            alert("Username can't be Empty!");
            return false;
        }

        if(validRegex.test(userName) === false){
            alert("Invalid Username");
            return false;
        }

        return true;
    }

    async function fetchData(username){
        const target_url = `https://leetcode-stats-api.herokuapp.com/${username}`; //works before 5pm
       
        
        try{   
            searchButton.disabled = true;
            searchText.textContent = "Searching..";
            searchButton.style.backgroundColor =  "gray";

            searchCircle.classList.remove("hidden"); // so, visible
            searchButton.classList.remove("forHover");

            container.classList.add("loadingAnimation");
            content_container.classList.remove("errorShadow"); // so that red shsdow disppers which appeared in the last error (ie catch)

            
            let response = await fetch(`https://alfa-leetcode-api.onrender.com/${username}/profile`);

            console.log("ready api: " + response.url);

            if(response.ok === false){
                const errorBody = await response.text();
                throw new Error(`${response.status}: ${errorBody.message || errorBody.error || "Something went wrong"}`);
            }

            let fetchedData = await response.json();
            console.log("Fetched data: ", fetchedData);  

            //check if API gave respnse = "true" but with error 
            if(fetchedData.errors && fetchedData.errors.length > 0){
                console.log(fetchedData.errors[0].message);
                const errorHere = fetchedData.errors[0].message;
                throw new Error(errorHere);
            }

            //call the display fun
            displayData(fetchedData);
            
        }
        catch(error){
            content_container.classList.add("errorShadow"); //red shadow when error
            analytics_section.textContent = "No data Found!    Api Response: " + error.message;
            console.log("in catch section: " + error.message);

        }
        finally{
            searchButton.disabled = false;
            searchText.textContent = "Search";
            searchButton.style.backgroundColor = "rgb(30, 160, 246)";

            searchButton.classList.add("forHover");
            searchCircle.classList.add("hidden");

            container.classList.remove("loadingAnimation");

        }
    }


    function updateStats(total, solved, element){
        const percentage = (solved / total) * 100;

        element.style.setProperty(`--percent`, `${percentage}%`);

        const progress_numbers = element.querySelector(".numbers");
        progress_numbers.textContent = `${solved} /${total}`;
    }


    function cardData(dataArray, element){
        const mappedElementArray = dataArray.map(
            arrayElement => {
                return `<dl class="cardText">
                            <dt>${arrayElement.tag}:</dt>
                            <dt>${arrayElement.value}</dt>
                        </dl>`
            }
        );
        element.innerHTML = `${mappedElementArray.join("")}`; // Array.join("")
        
    }


    //from github API (i think it only works at daytume - before 10pm)
    function displayData(data){
        //Questions
        const totalQue = data.totalQuestions;
        const totaleSolvedQue = data.totalSolved;
        const totaleEasyQue = data.totalEasy;
        const totaleMediumQue = data.totalMedium;
        const totalHardQue = data.totalHard;

        //Solved Questions
        const totalEasySolved = data.easySolved;
        const totalMediumSolved = data.mediumSolved;
        const totalHardSolved = data.hardSolved;

        //other Stats
        const userRanking = data.ranking;
        const contributionPOint = data.contributionPoint;
        

        //call update function for the three
        updateStats(totaleEasyQue, totalEasySolved, easy_circle);
        updateStats(totaleMediumQue, totalMediumSolved, medium_circle);
        updateStats(totalHardQue, totalHardSolved, hard_circle);


        // prepare card Data Array
        const dataArray = [
            {tag : "Ranking", value : userRanking},
            {tag : "Contribution Point", value : contributionPOint},
            {tag : "Total Questions", value : totalQue},
            {tag : "Total Solved Questions", value : totaleSolvedQue}
        ];
        console.log("card data: " + dataArray);
        cardData(dataArray, cardBox);
    }



    searchButton.addEventListener('click', function(){
        const userName = userInput.value;
        console.log("user input Username: " + userName);
        
        if(validateUsername(userName)){
            fetchData(userName);
        }
    });


});